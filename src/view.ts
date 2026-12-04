import { Notice, TextFileView, normalizePath, setIcon, type TFile, type WorkspaceLeaf } from 'obsidian';
import { MindMapEditor } from './core/editor.ts';
import type MindmapNotesPlugin from './main.ts';
import { tr } from './core/i18n.ts';

export const VIEW_TYPE = 'mindmap-notes';
/** Eigenes Mindmap-Symbol (Leiste, Tabs, Menüs); registriert in main.ts. */
export const ICON = 'mindmap-notes';

export class MindMapView extends TextFileView {
  private editor: MindMapEditor | null = null;

  private plugin: MindmapNotesPlugin;

  constructor(leaf: WorkspaceLeaf, plugin: MindmapNotesPlugin) {
    super(leaf);
    this.plugin = plugin;
  }

  getViewType(): string {
    return VIEW_TYPE;
  }

  getDisplayText(): string {
    return this.file?.basename ?? tr('Mindmap');
  }

  getIcon(): string {
    return ICON;
  }

  async onOpen(): Promise<void> {
    this.addAction('file-text', tr('Als Markdown bearbeiten'), () => void this.switchToMarkdown());
    this.contentEl.empty();
    this.editor = new MindMapEditor(
      this.contentEl,
      {
        onChange: (md) => {
          this.data = md;
          this.requestSave();
        },
        openLink: (href, internal, newTab) => {
          if (internal) void this.app.workspace.openLinkText(href, this.file?.path ?? '', newTab);
          else window.open(href, '_blank');
        },
        resolveImage: (link) => {
          const f = this.app.metadataCache.getFirstLinkpathDest(link, this.file?.path ?? '');
          return f ? this.app.vault.getResourcePath(f) : null;
        },
        setIcon: (el, icon) => setIcon(el, icon),
        saveExport: (name, blob) => this.saveExport(name, blob),
        switchToMarkdown: () => void this.switchToMarkdown(),
        title: () => this.file?.basename ?? '',
        rename: (name) => (this.file ? this.plugin.renameMindmap(this.file, name) : undefined),
        notify: (msg) => new Notice(msg),
        savePalettes: (list) => this.plugin.savePalettes(list),
      },
      {
        defaultTheme: this.plugin.settings.defaultTheme,
        defaultLayout: this.plugin.settings.defaultLayout,
        palettes: this.plugin.settings.palettes,
      },
    );
  }

  async onClose(): Promise<void> {
    this.editor?.destroy();
    this.editor = null;
  }

  getViewData(): string {
    return this.editor?.getMarkdown() ?? this.data;
  }

  setViewData(data: string, clear: boolean): void {
    this.data = data;
    this.editor?.load(data, clear);
  }

  clear(): void {
    // wird vor dem Laden einer anderen Datei aufgerufen; load(…, true) setzt alles zurück
  }

  async onRename(file: TFile): Promise<void> {
    await super.onRename(file);
    this.editor?.refreshTitle();
  }

  async onLoadFile(file: TFile): Promise<void> {
    await super.onLoadFile(file);
    this.editor?.refreshTitle();
  }

  /** Namensfeld der Mindmap zum Bearbeiten öffnen. */
  editTitle(): void {
    this.editor?.editTitle();
  }

  onResize(): void {
    this.editor?.render();
  }

  applySettings(): void {
    this.editor?.setOptions({
      defaultTheme: this.plugin.settings.defaultTheme,
      defaultLayout: this.plugin.settings.defaultLayout,
      palettes: this.plugin.settings.palettes,
    });
  }

  async switchToMarkdown(): Promise<void> {
    const file = this.file;
    if (!file) return;
    await this.save();
    this.plugin.markdownOverride.set(this.leaf, file.path);
    await this.leaf.setViewState({ type: 'markdown', state: { file: file.path }, active: true });
  }

  private async saveExport(name: string, blob: Blob): Promise<void> {
    const folder = this.file?.parent?.path ?? '';
    const base = name.replace(/\.[^.]+$/, '');
    const ext = name.slice(base.length);
    let path = normalizePath(folder ? `${folder}/${name}` : name);
    for (let i = 1; this.app.vault.getAbstractFileByPath(path); i++) {
      path = normalizePath(folder ? `${folder}/${base} ${i}${ext}` : `${base} ${i}${ext}`);
    }
    const created: TFile = await this.app.vault.createBinary(path, await blob.arrayBuffer());
    new Notice(tr('Exportiert: {0}', created.path));
  }
}
