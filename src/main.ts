import {
  MarkdownView,
  Modal,
  Notice,
  Plugin,
  PluginSettingTab,
  Setting,
  TFile,
  TFolder,
  WorkspaceLeaf,
  addIcon,
  getLanguage,
  normalizePath,
  type App,
  type ViewState,
} from 'obsidian';
import { ICON, MindMapView, VIEW_TYPE } from './view.ts';
import { THEMES, cleanTemplates, type PaletteTemplate } from './core/themes.ts';
import type { LayoutMode } from './core/model.ts';
import { iconPaths } from './core/icons.ts';
import { configureLanguage, getLang, onLangChange, setLang, tr, type Lang } from './core/i18n.ts';
import { configureHelp } from './core/help.ts';

/** Frontmatter-Schlüssel, der eine Notiz automatisch als Mindmap öffnet. */
export const FRONTMATTER_KEY = 'mindmap-plugin';

interface Settings {
  defaultTheme: string;
  defaultLayout: LayoutMode;
  autoOpen: boolean;
  newFileFolder: string;
  /** Eigene Farbpaletten (Vorlagen aus dem Paletten-Manager) */
  palettes: PaletteTemplate[];
  /** Sprache der Oberfläche; fehlt = Sprache von Obsidian */
  lang?: Lang;
  /** Info-Symbole der Hilfe an oder aus; fehlt = an */
  help?: boolean;
}

const DEFAULTS: Settings = {
  defaultTheme: 'obsidian',
  defaultLayout: 'horizontal',
  autoOpen: true,
  newFileFolder: '',
  palettes: [],
};

export default class MindmapNotesPlugin extends Plugin {
  settings: Settings = { ...DEFAULTS };
  /** Blätter, in denen der Nutzer bewusst zur Markdown-Ansicht gewechselt hat. */
  markdownOverride = new WeakMap<WorkspaceLeaf, string>();

  async onload(): Promise<void> {
    const own = (await this.loadData()) as Partial<Settings> | null;
    const legacy = own ? null : await this.loadLegacyData();
    this.settings = { ...DEFAULTS, ...(own ?? legacy) };
    this.settings.palettes = cleanTemplates(this.settings.palettes);
    if (legacy) await this.saveData(this.settings); // alte Einstellungen gleich unter neuem Namen sichern
    // Sprache und Hilfe liegen in den Plugin-Einstellungen (wandern mit dem Vault, z. B. per Obsidian Sync).
    // Vor allem anderen setzen, damit Befehle und Ansichten gleich in der richtigen Sprache erscheinen.
    const lang = this.settings.lang;
    configureLanguage({
      initial: lang === 'de' || lang === 'en' ? lang : obsidianLang(),
      save: (l) => {
        this.settings.lang = l;
        void this.saveData(this.settings);
      },
    });
    configureHelp({
      initial: this.settings.help !== false,
      save: (on) => {
        this.settings.help = on;
        void this.saveData(this.settings);
      },
    });
    addIcon(
      ICON,
      `<g transform="scale(4.1667)" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${iconPaths('mindmap')}</g>`,
    );
    this.registerView(VIEW_TYPE, (leaf) => new MindMapView(leaf, this));
    this.patchOpenAsMindmap();
    this.watchExplorerIcons();

    this.addRibbonIcon(ICON, tr('Neue Mindmap'), () => void this.createMindmap());

    this.addCommand({
      id: 'new-mindmap',
      name: tr('Neue Mindmap erstellen'),
      callback: () => void this.createMindmap(),
    });

    this.addCommand({
      id: 'rename-mindmap',
      name: tr('Mindmap umbenennen'),
      checkCallback: (checking) => {
        const mind = this.app.workspace.getActiveViewOfType(MindMapView);
        if (mind && !checking) mind.editTitle();
        return !!mind;
      },
    });

    this.addCommand({
      id: 'toggle-mindmap-view',
      name: tr('Zwischen Mindmap und Markdown umschalten'),
      checkCallback: (checking) => {
        const mind = this.app.workspace.getActiveViewOfType(MindMapView);
        if (mind) {
          if (!checking) void mind.switchToMarkdown();
          return true;
        }
        const md = this.app.workspace.getActiveViewOfType(MarkdownView);
        if (md?.file) {
          if (!checking) void this.openAsMindmap(md.leaf, md.file, true);
          return true;
        }
        return false;
      },
    });

    this.registerEvent(
      this.app.workspace.on('file-menu', (menu, file, _source, leaf) => {
        if (!(file instanceof TFile) || file.extension !== 'md') return;
        menu.addItem((item) =>
          item
            .setTitle(this.isMindmap(file.path) ? tr('Als Mindmap öffnen') : tr('Als Mindmap öffnen (und merken)'))
            .setIcon(ICON)
            .onClick(() => void this.openAsMindmap(leaf ?? this.app.workspace.getLeaf(false), file, true)),
        );
      }),
    );

    // Notizen mit "mindmap-plugin" im Frontmatter direkt als Mindmap öffnen
    this.registerEvent(
      this.app.workspace.on('file-open', (file) => {
        if (!file || !this.settings.autoOpen || file.extension !== 'md') return;
        const md = this.app.workspace.getActiveViewOfType(MarkdownView);
        if (!md || md.file !== file) return;
        if (this.markdownOverride.get(md.leaf) === file.path) return;
        if (!this.app.metadataCache.getFileCache(file)?.frontmatter?.[FRONTMATTER_KEY]) return;
        void this.openAsMindmap(md.leaf, file);
      }),
    );

    this.addSettingTab(new SettingsTab(this.app, this));
  }

  /** Öffnet eine Notiz als Mindmap; `remember` markiert sie im Frontmatter, damit sie künftig immer so aufgeht. */
  async openAsMindmap(leaf: WorkspaceLeaf, file: TFile, remember = false): Promise<void> {
    if (remember && !this.isMindmap(file.path)) {
      await this.app.fileManager.processFrontMatter(file, (fm: Record<string, unknown>) => {
        fm[FRONTMATTER_KEY] = 'basic';
      });
    }
    this.markdownOverride.delete(leaf);
    await leaf.setViewState({ type: VIEW_TYPE, state: { file: file.path }, active: true });
  }

  /** Notiz mit "mindmap-plugin" im Frontmatter? */
  isMindmap(path: string): boolean {
    const file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof TFile) || file.extension !== 'md') return false;
    return !!this.app.metadataCache.getFileCache(file)?.frontmatter?.[FRONTMATTER_KEY];
  }

  /**
   * Mindmap-Notizen gleich als Mindmap öffnen statt erst als Text: jede Anfrage,
   * eine solche Notiz in der Markdown-Ansicht zu öffnen, wird umgeleitet
   * (Dateibaum, Links, Suche, Schnellwechsler, Wiederherstellen beim Start).
   */
  private patchOpenAsMindmap(): void {
    const redirect = (leaf: WorkspaceLeaf, state: ViewState) => this.redirectViewState(leaf, state);
    const proto = WorkspaceLeaf.prototype;
    // eslint-disable-next-line @typescript-eslint/unbound-method -- wird unten mit dem richtigen `this` aufgerufen und beim Entladen zurückgesetzt
    const original = proto.setViewState;
    proto.setViewState = function (this: WorkspaceLeaf, state: ViewState, eState?: unknown) {
      return original.call(this, redirect(this, state), eState);
    };
    this.register(() => {
      proto.setViewState = original;
    });
  }

  private redirectViewState(leaf: WorkspaceLeaf, state: ViewState): ViewState {
    if (state.type !== 'markdown' || !this.settings.autoOpen) return state;
    const path = state.state?.file;
    if (typeof path !== 'string') return state;
    const override = this.markdownOverride.get(leaf);
    if (override === path) return state; // bewusst als Markdown geöffnet
    if (override !== undefined) this.markdownOverride.delete(leaf);
    // Seitenvorschau beim Überfahren von Links bleibt Text
    const el = (leaf as unknown as { containerEl?: HTMLElement }).containerEl;
    if (el?.closest?.('.hover-popover, .popover')) return state;
    if (!this.isMindmap(path)) return state;
    return { ...state, type: VIEW_TYPE };
  }

  /** Mindmap-Symbol vor Mindmap-Notizen im Dateibaum. */
  private watchExplorerIcons(): void {
    // Eigenes Stylesheet ohne <style>-Element: die Regeln hängen von den Mindmap-Pfaden ab
    // und lassen sich deshalb nicht fest in styles.css schreiben.
    const doc = this.app.workspace.containerEl.doc; // Hauptfenster, dort steht der Dateibaum
    const sheet = new doc.defaultView!.CSSStyleSheet();
    doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
    this.register(() => {
      doc.adoptedStyleSheets = doc.adoptedStyleSheets.filter((s) => s !== sheet);
    });
    const paths = new Set<string>();
    let queued = 0;
    let lastKey: string | null = null;
    const flush = () => {
      queued = 0;
      const key = [...paths].sort().join('\n');
      if (key === lastKey) return;
      lastKey = key;
      if (!paths.size) {
        sheet.replaceSync('');
        return;
      }
      const sel = [...paths]
        .map((p) => `.nav-file-title[data-path="${CSS.escape(p)}"] .nav-file-title-content::before`)
        .join(',\n');
      sheet.replaceSync(`${sel} {
  content: ''; display: inline-block; flex: 0 0 auto;
  width: 14px; height: 14px; margin-right: 5px; vertical-align: -2px;
  background-color: var(--interactive-accent);
  -webkit-mask: var(--mm-file-icon) center / contain no-repeat;
  mask: var(--mm-file-icon) center / contain no-repeat;
}`);
    };
    const schedule = () => {
      if (!queued) queued = window.setTimeout(flush, 50);
    };
    const check = (file: TFile) => {
      const had = paths.has(file.path);
      const is = this.isMindmap(file.path);
      if (is) paths.add(file.path);
      else paths.delete(file.path);
      if (had !== is) schedule();
    };
    const scanAll = () => {
      paths.clear();
      for (const f of this.app.vault.getMarkdownFiles()) if (this.isMindmap(f.path)) paths.add(f.path);
      schedule();
    };
    this.app.workspace.onLayoutReady(scanAll);
    this.registerEvent(this.app.metadataCache.on('resolved', scanAll));
    this.registerEvent(this.app.metadataCache.on('changed', (file) => check(file)));
    this.registerEvent(
      this.app.vault.on('rename', (file, oldPath) => {
        if (paths.delete(oldPath)) schedule();
        if (file instanceof TFile) check(file);
      }),
    );
    this.registerEvent(
      this.app.vault.on('delete', (file) => {
        if (paths.delete(file.path)) schedule();
      }),
    );
    this.register(() => window.clearTimeout(queued));
  }

  async createMindmap(): Promise<void> {
    const name = await askName(this.app, tr('Neue Mindmap'), tr('Mindmap'), tr('Anlegen'));
    if (name === null) return;
    const active = this.app.workspace.getActiveFile();
    let folder = this.settings.newFileFolder.trim();
    if (!folder) folder = active?.parent?.path ?? '';
    if (folder && !(this.app.vault.getAbstractFileByPath(normalizePath(folder)) instanceof TFolder)) {
      await this.app.vault.createFolder(normalizePath(folder));
    }
    const path = (i: number) => normalizePath(`${folder ? folder + '/' : ''}${name}${i ? ' ' + i : ''}.md`);
    let i = 0;
    while (this.app.vault.getAbstractFileByPath(path(i))) i++;
    const file = await this.app.vault.create(path(i), `---\n${FRONTMATTER_KEY}: basic\n---\n\n# ${name}\n`);
    await this.openAsMindmap(this.app.workspace.getLeaf(false), file);
    new Notice(tr('Neue Mindmap angelegt – Tab fügt Unterthemen hinzu.'));
  }

  /** Datei umbenennen (Links im Vault werden mit angepasst). */
  async renameMindmap(file: TFile, name: string): Promise<string | void> {
    const clean = name.trim();
    if (!clean || clean === file.basename) return;
    const bad = clean.match(/[\\/:*?"<>|#^[\]]/);
    if (bad) return tr('Der Name darf kein „{0}“ enthalten.', bad[0]);
    const dir = file.parent?.path && file.parent.path !== '/' ? file.parent.path + '/' : '';
    const target = normalizePath(`${dir}${clean}.${file.extension}`);
    const existing = this.app.vault.getAbstractFileByPath(target);
    if (existing && existing !== file) return tr('„{0}“ gibt es in diesem Ordner schon.', clean);
    try {
      await this.app.fileManager.renameFile(file, target);
    } catch (e) {
      return tr('Umbenennen fehlgeschlagen: {0}', (e as Error).message);
    }
  }

  /** Vorlagen speichern (aus dem Paletten-Manager einer Mindmap oder den Einstellungen). */
  async savePalettes(palettes: PaletteTemplate[]): Promise<void> {
    this.settings.palettes = palettes.map((p) => ({ ...p, colors: [...p.colors] }));
    await this.saveSettings();
  }

  /**
   * Einstellungen aus der Zeit, als das Plugin noch „Simple Mindmap“ hieß (Ordner simple-mindmap).
   * Nur gelesen, wenn es unter dem neuen Namen noch keine gibt; beim nächsten Speichern landen sie hier.
   */
  private async loadLegacyData(): Promise<Partial<Settings> | null> {
    try {
      const path = normalizePath(`${this.app.vault.configDir}/plugins/simple-mindmap/data.json`);
      if (!(await this.app.vault.adapter.exists(path))) return null;
      const data = JSON.parse(await this.app.vault.adapter.read(path)) as Partial<Settings>;
      return data && typeof data === 'object' ? data : null;
    } catch {
      return null;
    }
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE)) {
      if (leaf.view instanceof MindMapView) leaf.view.applySettings();
    }
  }
}

class SettingsTab extends PluginSettingTab {
  private plugin: MindmapNotesPlugin;

  constructor(app: App, plugin: MindmapNotesPlugin) {
    super(app, plugin);
    this.plugin = plugin;
    plugin.register(
      onLangChange(() => {
        if (this.containerEl.isShown()) this.display();
      }),
    );
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    const s = this.plugin.settings;

    // Sprache der Oberfläche (gilt für alle Mindmaps, wird in den Plugin-Einstellungen gespeichert)
    new Setting(containerEl)
      .setName('Sprache / Language')
      .setDesc(tr('Oberfläche auf Deutsch oder Englisch. Auch unten links in jeder Mindmap umschaltbar. Befehle und Menüs übernehmen die Sprache nach einem Neustart von Obsidian.'))
      .addDropdown((d) =>
        d
          .addOption('de', 'Deutsch')
          .addOption('en', 'English')
          .setValue(getLang())
          .onChange((v) => setLang(v as Lang)),
      );

    new Setting(containerEl)
      .setName(tr('Standard-Stilvorlage'))
      .setDesc(tr('Für Mindmaps ohne eigene Stilvorlage. „Obsidian“ übernimmt die Farben des aktiven Themes (hell/dunkel).'))
      .addDropdown((d) => {
        for (const t of THEMES) d.addOption(t.id, tr(t.name));
        d.setValue(s.defaultTheme).onChange(async (v) => {
          s.defaultTheme = v;
          await this.plugin.saveSettings();
        });
      });

    new Setting(containerEl)
      .setName(tr('Mindmaps immer grafisch öffnen'))
      .setDesc(
        tr('Notizen mit „{0}“ im Frontmatter öffnen direkt als Mindmap – aus dem Dateibaum, über Links und die Suche. „Als Mindmap öffnen (und merken)“ im Kontextmenü setzt diese Eigenschaft.', FRONTMATTER_KEY),
      )
      .addToggle((t) =>
        t.setValue(s.autoOpen).onChange(async (v) => {
          s.autoOpen = v;
          await this.plugin.saveSettings();
        }),
      );

    new Setting(containerEl)
      .setName(tr('Ordner für neue Mindmaps'))
      .setDesc(tr('Leer = Ordner der gerade geöffneten Notiz.'))
      .addText((t) =>
        t.setPlaceholder(tr('z. B. Mindmaps')).setValue(s.newFileFolder).onChange(async (v) => {
          s.newFileFolder = v;
          await this.plugin.saveSettings();
        }),
      );

    this.displayPalettes(containerEl);
  }

  /** Eigene Farbpaletten: umbenennen und löschen. Angelegt werden sie in der Mindmap. */
  private displayPalettes(containerEl: HTMLElement): void {
    new Setting(containerEl).setName(tr('Eigene Farbpaletten')).setHeading();
    const list = this.plugin.settings.palettes;
    if (!list.length) {
      containerEl.createEl('p', {
        cls: 'setting-item-description',
        text: tr('Noch keine Vorlagen. In einer Mindmap über „Farbpalette & Transparenz“ in der Werkzeugleiste Farben einstellen und als Vorlage speichern.'),
      });
      return;
    }
    for (const tpl of list) {
      const setting = new Setting(containerEl);
      const strip = setting.nameEl.createDiv({ cls: 'mm-settings-strip' });
      for (const c of tpl.colors) strip.createEl('i').style.background = c;
      setting.setDesc(tr('{0} Farben · Deckkraft {1} %', tpl.colors.length, tpl.opacity));
      setting.addText((t) =>
        t.setValue(tpl.name).onChange(async (v) => {
          const name = v.trim();
          if (!name) return;
          tpl.name = name.slice(0, 60);
          await this.plugin.savePalettes(list);
        }),
      );
      setting.addExtraButton((b) =>
        b
          .setIcon('trash-2')
          .setTooltip(tr('Vorlage löschen'))
          .onClick(async () => {
            if (!(await confirmDelete(this.app, tpl.name))) return;
            await this.plugin.savePalettes(list.filter((x) => x !== tpl));
            this.display();
          }),
      );
    }
  }
}

/** Oberflächensprache von Obsidian (Deutsch oder sonst Englisch). */
function obsidianLang(): Lang {
  // getLanguage() gibt es erst ab Obsidian 1.8.7; in älteren Versionen fehlt die Funktion zur Laufzeit
  const get = getLanguage as (() => string) | undefined;
  const code = typeof get === 'function' ? get() : 'en';
  return code.toLowerCase().startsWith('de') ? 'de' : 'en';
}

/** Sicherheitsabfrage vor dem Löschen einer Vorlage. */
function confirmDelete(app: App, name: string): Promise<boolean> {
  return new Promise((resolve) => {
    let ok = false;
    const modal = new Modal(app);
    modal.titleEl.setText(tr('Vorlage löschen?'));
    modal.contentEl.createEl('p', {
      text: tr('„{0}“ wird gelöscht. Mindmaps, die diese Farben schon verwenden, behalten sie.', name),
    });
    const buttons = modal.contentEl.createDiv({ cls: 'modal-button-container' });
    buttons.createEl('button', { text: tr('Löschen'), cls: 'mod-warning' }).addEventListener('click', () => {
      ok = true;
      modal.close();
    });
    buttons.createEl('button', { text: tr('Abbrechen') }).addEventListener('click', () => modal.close());
    modal.onClose = () => resolve(ok);
    modal.open();
  });
}

/** Fragt nach einem Namen; `null` = abgebrochen. */
function askName(app: App, title: string, value: string, cta: string): Promise<string | null> {
  return new Promise((resolve) => {
    let result: string | null = null;
    const modal = new Modal(app);
    modal.titleEl.setText(title);
    const input = modal.contentEl.createEl('input', { type: 'text', cls: 'mm-name-input' });
    input.value = value;
    input.placeholder = tr('Name der Mindmap');
    const buttons = modal.contentEl.createDiv({ cls: 'modal-button-container' });
    const ok = buttons.createEl('button', { text: cta, cls: 'mod-cta' });
    const cancel = buttons.createEl('button', { text: tr('Abbrechen') });
    const submit = () => {
      const v = input.value.trim();
      const bad = v.match(/[\\/:*?"<>|#^[\]]/);
      if (!v) return void new Notice(tr('Bitte einen Namen eingeben.'));
      if (bad) return void new Notice(tr('Der Name darf kein „{0}“ enthalten.', bad[0]));
      result = v;
      modal.close();
    };
    ok.addEventListener('click', submit);
    cancel.addEventListener('click', () => modal.close());
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        submit();
      }
    });
    modal.onClose = () => resolve(result);
    modal.open();
    input.focus();
    input.select();
  });
}
