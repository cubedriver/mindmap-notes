// Interaktiver Mindmap-Editor. Reines DOM, keine Obsidian-Abhängigkeit:
// Obsidian (oder eine andere Umgebung) bindet ihn über MindMapHost an.

import { DEFAULT_LAYOUT, edgePath, layoutDoc, type Box, type LayoutResult } from './layout.ts';
import { parseMarkdown, serializeMarkdown, subtreeToMarkdown, textToNodes } from './markdown.ts';
import {
  contains,
  countDescendants,
  createGroup,
  createNode,
  createRelation,
  createTextBox,
  findNode,
  FONT_SCALE,
  pathKeys,
  removeNode,
  setKindDeep,
  splitExplain,
  tagFromTitle,
  walk,
  type BoxStyle,
  type FontSize,
  type Group,
  type LayoutMode,
  type MindDoc,
  type MindNode,
  type Point,
  type Relation,
  type TextAlign,
  type TextBox,
} from './model.ts';
import {
  COLOR_CHOICES,
  FILL_CHOICES,
  getTheme,
  MAX_PALETTE_COLORS,
  newPaletteId,
  readableOn,
  TEXT_COLOR_CHOICES,
  THEMES,
  withPalette,
  type PaletteTemplate,
  type Theme,
} from './themes.ts';
import { plainText, rawOffset, renderInline } from './inline.ts';
import { HelpLayer } from './help.ts';
import { tr, onLangChange } from './i18n.ts';
import { icon } from './icons.ts';

export interface MindMapHost {
  /** Neues Markdown nach jeder Änderung. */
  onChange(markdown: string): void;
  openLink?(href: string, internal: boolean, newTab: boolean): void;
  resolveImage?(link: string): string | null;
  setIcon?(el: HTMLElement, icon: string): void;
  saveExport?(filename: string, data: Blob): Promise<void> | void;
  switchToMarkdown?(): void;
  title?(): string;
  /** Mindmap (Datei) umbenennen. Gibt bei Misserfolg eine Fehlermeldung zurück. */
  rename?(name: string): Promise<string | void> | string | void;
  notify?(message: string): void;
  /** Eigene Farbpaletten dauerhaft speichern. Fehlt sie, gibt es keine Vorlagen. */
  savePalettes?(palettes: PaletteTemplate[]): Promise<void> | void;
}

export interface EditorOptions {
  defaultTheme: string;
  defaultLayout: LayoutMode;
  /** Gespeicherte eigene Farbpaletten (Vorlagen) */
  palettes?: PaletteTemplate[];
}

interface DragState {
  id: string;
  pointerId: number;
  startX: number;
  startY: number;
  moved: boolean;
  subtree: string[];
  /** an Themen des Teilbaums angeheftete Textboxen (wandern mit) */
  boxes: string[];
  target: string | null;
}

/** Auswahlrechteck (⇧ Ziehen auf der Fläche) */
interface LassoState {
  pointerId: number;
  start: Point;
  cur: Point;
  moved: boolean;
}

/** Element mit eigener Rahmen-/Hintergrundfarbe und Deckkraft */
type Styleable = MindNode | TextBox | Group;

interface PanState {
  pointerId: number;
  startX: number;
  startY: number;
  origX: number;
  origY: number;
  moved: boolean;
}

interface EditState {
  id: string;
  kind: 'node' | 'text' | 'group' | 'relation';
  input: HTMLTextAreaElement;
  isNew: boolean;
  done: boolean;
}

interface EditOptions {
  isNew?: boolean;
  /** an den Text anhängen (getipptes Zeichen) */
  append?: string;
  /** Schreibmarke an diese Stelle im Markdown */
  caret?: number;
  /** ganzen Text markieren */
  selectAll?: boolean;
}

/** Verschieben oder Breite ändern einer Textbox */
interface BoxDragState {
  id: string;
  pointerId: number;
  mode: 'move' | 'resize';
  startX: number;
  startY: number;
  origX: number;
  origY: number;
  origW: number;
  moved: boolean;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Thema anklicken: Textbox anheften oder Querverbindung ziehen */
interface PickState {
  kind: 'attach' | 'relate';
  /** Textbox bzw. Ausgangsthema */
  id: string;
}

/** Gezeichnete Querverbindung (Seitenkoordinaten) */
/** Ausschnitt der Arbeitsfläche: Verschiebung und Zoom */
interface View {
  x: number;
  y: number;
  scale: number;
}

/** Eine geöffnete Sub-Mindmap: ihr Kernthema und die Ansicht der Ebene darüber */
interface ScopeEntry {
  id: string;
  /** Ansicht der übergeordneten Mindmap beim Hineinzoomen (null = neu einpassen) */
  view: View | null;
}

interface RelationGeo {
  d: string;
  head: string;
  mid: Point;
  /** ein Ende liegt in einem eingeklappten Zweig */
  faded: boolean;
}

/** Textauszeichnungen (Inline-Markdown) */
export type FormatKind = 'bold' | 'italic' | 'strike' | 'highlight' | 'code' | 'link' | 'wikilink' | 'list';

const MARKS: Record<'bold' | 'italic' | 'strike' | 'highlight' | 'code', string> = {
  bold: '**',
  italic: '*',
  strike: '~~',
  highlight: '==',
  code: '`',
};

/** Schaltflächen der Formatleiste: Art, Beschriftung, Tooltip, Tastenkürzel */
const FORMAT_BUTTONS: { kind: FormatKind; glyph?: string; ico?: string; tip: string; keys: string }[] = [
  { kind: 'bold', glyph: 'B', tip: 'Fett', keys: '⌘B' },
  { kind: 'italic', glyph: 'I', tip: 'Kursiv', keys: '⌘I' },
  { kind: 'strike', glyph: 'S', tip: 'Durchgestrichen', keys: '⇧⌘X' },
  { kind: 'highlight', glyph: 'ab', tip: 'Markieren', keys: '⇧⌘H' },
  { kind: 'code', ico: 'code', tip: 'Code', keys: '' },
  { kind: 'link', ico: 'link', tip: 'Weblink', keys: '⌘K' },
  { kind: 'wikilink', ico: 'wikilink', tip: 'Link auf eine Notiz [[…]]', keys: '' },
  { kind: 'list', ico: 'list', tip: 'Aufzählung', keys: '' },
];

/** Wofür ein Knopf eine Auswahl braucht: 'node' = Thema, 'any' = auch Textbox, 'all' = auch Umrandung, 'del' = auch Querverbindung */
type Scope = 'node' | 'any' | 'all' | 'del';

const SVG_NS = 'http://www.w3.org/2000/svg';
const MAX_HISTORY = 200;
/** Höhe, die die schwebende Werkzeugleiste oben verdeckt */
const TOOLBAR_SPACE = 64;

export class MindMapEditor {
  readonly el: HTMLElement;
  private toolbar: HTMLElement;
  private viewport: HTMLElement;
  private stage: HTMLElement;
  private svg: SVGSVGElement;
  private nodeLayer: HTMLElement;
  private textLayer: HTMLElement;
  private groupLayer: HTMLElement;
  private relLayer: HTMLElement;
  private exCard: HTMLElement;
  private lassoEl: HTMLElement;
  private elementBar: HTMLElement;
  private elementBarSig = '';
  private pickHint: HTMLElement;
  private formatBar: HTMLElement;
  private outlineEl: HTMLElement;
  private hintEl: HTMLElement;
  private zoomLabel!: HTMLButtonElement;
  private themeBtn!: HTMLButtonElement;
  private undoBtn!: HTMLButtonElement;
  private redoBtn!: HTMLButtonElement;
  /** Knöpfe, die eine Auswahl brauchen: 'node' = nur Themen, 'any' = auch Textboxen, 'all' = auch Umrandungen */
  private selectionButtons: { b: HTMLButtonElement; scope: Scope }[] = [];
  private tipEl!: HTMLElement;
  /** Info-Symbole mit Hilfekarten */
  private help!: HelpLayer;
  private zoomDock!: HTMLElement;
  private tipTimer = 0;
  private popover: HTMLElement | null = null;

  private doc: MindDoc;
  private layout: LayoutResult | null = null;
  private nodeEls = new Map<string, HTMLElement>();
  private textEls = new Map<string, HTMLElement>();
  private groupEls = new Map<string, HTMLElement>();
  /** Rechteck jeder sichtbaren Umrandung (Seitenkoordinaten) */
  private groupRects = new Map<string, Rect>();
  /** Beschriftungen der Querverbindungen */
  private relEls = new Map<string, HTMLElement>();
  private relGeo = new Map<string, RelationGeo>();
  /** Erklärungen: alle zeigen bzw. einzeln aufgeklappte Themen */
  private showExplain = false;
  private openExplain = new Set<string>();
  /** Thema, über dem die Maus steht (Erklärungskarte) */
  private exHover: string | null = null;
  private exTimer = 0;
  /** letzte bekannte Mitte jedes Themas (für Textboxen, deren Thema gelöscht wird) */
  private anchorCache = new Map<string, Point>();
  private boxDrag: BoxDragState | null = null;
  private lasso: LassoState | null = null;
  /** Thema anklicken: Textbox anheften oder Querverbindung ziehen */
  private picking: PickState | null = null;
  private rubberEl: SVGPathElement | null = null;
  /** zuletzt gewähltes Element (Bearbeiten, Tastatur, Formatleiste) */
  private selected: string | null = null;
  /** alle gewählten Elemente (⇧ Klick, Auswahlrechteck); enthält `selected` */
  private selection = new Set<string>();
  private editing: EditState | null = null;
  private drag: DragState | null = null;
  private pan: PanState | null = null;
  private view: View = { x: 0, y: 0, scale: 1 };
  /** geöffnete Sub-Mindmaps von oben nach unten (leer = oberste Ebene) */
  private focusStack: ScopeEntry[] = [];
  /** läuft gerade der Zoom in eine Sub-Mindmap hinein oder heraus? */
  private animating = false;
  private crumbsEl: HTMLElement;
  private crumbsSig = '';
  private undoStack: string[] = [];
  private redoStack: string[] = [];
  private lastMarkdown: string | null = null;
  private autofocus = false;
  private showOutline = false;
  private needsCenter = true;
  private renderQueued = false;
  private resizeObserver: ResizeObserver;
  private toggles = new Map<string, HTMLElement>();
  private tipsBound = false;
  private disposers: (() => void)[] = [];

  private host: MindMapHost;
  private options: EditorOptions;
  private titleEl: HTMLElement;
  private titleInput: HTMLInputElement;

  constructor(parent: HTMLElement, host: MindMapHost, options: EditorOptions) {
    this.host = host;
    this.options = { ...options };
    const d = parent.ownerDocument;
    this.doc = parseMarkdown('', { layout: options.defaultLayout });

    this.el = d.createElement('div');
    this.el.className = 'mm-root';
    this.el.tabIndex = 0;

    this.toolbar = div(d, 'mm-toolbar');
    const body = div(d, 'mm-body');
    this.viewport = div(d, 'mm-viewport');
    this.stage = div(d, 'mm-stage');
    this.svg = d.createElementNS(SVG_NS, 'svg');
    this.svg.classList.add('mm-edges');
    this.nodeLayer = div(d, 'mm-nodes');
    this.textLayer = div(d, 'mm-texts');
    this.groupLayer = div(d, 'mm-groups');
    this.relLayer = div(d, 'mm-rels');
    this.exCard = div(d, 'mm-ex-card');
    this.exCard.hidden = true;
    this.lassoEl = div(d, 'mm-lasso');
    this.lassoEl.hidden = true;
    this.outlineEl = div(d, 'mm-outline');
    this.hintEl = div(d, 'mm-hint');
    this.pickHint = div(d, 'mm-pick-hint');
    this.pickHint.hidden = true;

    this.stage.append(this.svg, this.groupLayer, this.textLayer, this.nodeLayer, this.relLayer, this.exCard, this.lassoEl);
    this.viewport.append(this.stage, this.hintEl, this.pickHint);
    body.append(this.viewport, this.outlineEl);
    this.titleInput = d.createElement('input');
    this.titleInput.className = 'mm-title-input';
    this.titleInput.spellcheck = false;
    this.titleEl = div(d, 'mm-title');
    this.titleEl.append(this.titleInput, icon(d, 'pencil'));
    this.crumbsEl = div(d, 'mm-crumbs');
    this.crumbsEl.hidden = true;
    this.crumbsEl.setAttribute('role', 'navigation');
    for (const type of ['pointerdown', 'dblclick', 'wheel', 'contextmenu'] as const) {
      this.crumbsEl.addEventListener(type, (e) => e.stopPropagation());
    }
    this.formatBar = div(d, 'mm-formatbar');
    this.formatBar.hidden = true;
    this.elementBar = div(d, 'mm-elbar');
    this.elementBar.hidden = true;
    this.elementBar.setAttribute('role', 'toolbar');
    for (const type of ['pointerdown', 'dblclick', 'wheel', 'contextmenu'] as const) {
      this.elementBar.addEventListener(type, (e) => e.stopPropagation());
    }
    this.titleEl.dataset.help = 'title';
    this.crumbsEl.dataset.help = 'crumbs';
    this.formatBar.dataset.help = 'formatbar';
    this.elementBar.dataset.help = 'elbar';
    this.el.append(this.toolbar, body, this.titleEl, this.crumbsEl, this.formatBar, this.elementBar);
    parent.append(this.el);
    this.bindTitle();
    this.refreshTitle();

    this.buildToolbar();
    this.buildFormatBar();
    this.labelStatic();
    this.help = this.makeHelp();
    this.bindEvents();
    // Sprache umgeschaltet (auch in einer anderen geöffneten Mindmap): alle Beschriftungen neu
    this.disposers.push(onLangChange(() => this.relabel()));

    this.resizeObserver = new ResizeObserver(() => {
      if (this.needsCenter && this.viewport.clientWidth > 0) this.centerView();
    });
    this.resizeObserver.observe(this.viewport);
  }

  // ───────────────────────── öffentliche API ─────────────────────────

  /** Markdown laden. `reset` = andere Datei (Ansicht und Verlauf zurücksetzen). */
  load(markdown: string, reset: boolean): void {
    if (!reset && markdown === this.lastMarkdown) return;
    const keys = (this.selected || this.focusStack.length) && !reset ? pathKeys(this.doc) : null;
    const scopeKeys = this.focusStack.map((e) => ({ key: keys?.get(e.id) ?? null, view: e.view }));
    const selectedKey = keys?.get(this.selected!) ?? null;
    const selectedText = this.selected && !reset ? this.doc.texts.findIndex((t) => t.id === this.selected) : -1;
    if (!reset) this.pushUndo();
    this.doc = parseMarkdown(markdown, { layout: this.options.defaultLayout });
    this.lastMarkdown = markdown;
    this.cancelEdit();
    if (reset) {
      this.undoStack = [];
      this.redoStack = [];
      this.selected = null;
      this.selection.clear();
      this.needsCenter = true;
      this.focusStack = [];
      this.endPick();
    } else {
      this.selected = null;
      this.selection.clear();
      if (this.picking && !this.exists(this.picking.id)) this.endPick();
      if (selectedKey) {
        for (const [id, key] of pathKeys(this.doc)) if (key === selectedKey) this.selected = id;
      }
      if (selectedText >= 0) this.selected = this.doc.texts[selectedText]?.id ?? null;
      // geöffnete Sub-Mindmaps über den Pfad der Titel wiederfinden
      if (scopeKeys.length) {
        const byKey = new Map<string, string>();
        for (const [id, key] of pathKeys(this.doc)) byKey.set(key, id);
        this.focusStack = scopeKeys
          .map((e) => ({ id: (e.key !== null && byKey.get(e.key)) || '', view: e.view }))
          .filter((e) => e.id);
      }
    }
    this.render();
    if (reset) this.centerView();
  }

  getMarkdown(): string {
    return this.lastMarkdown ?? serializeMarkdown(this.doc);
  }

  setOptions(options: Partial<EditorOptions>): void {
    Object.assign(this.options, options);
    this.render();
    if ('palettes' in options) this.refreshPaletteManager();
  }

  focus(): void {
    this.el.focus({ preventScroll: true });
  }

  /** Namen neu vom Host holen, z. B. nach dem Umbenennen der Datei. */
  refreshTitle(): void {
    const name = this.host.title?.() ?? '';
    this.titleEl.hidden = !name;
    if (this.el.ownerDocument.activeElement !== this.titleInput) this.setTitleValue(name);
  }

  /** Namensfeld zum Bearbeiten öffnen. */
  editTitle(): void {
    if (!this.host.rename) return;
    this.titleInput.focus();
    this.titleInput.select();
  }

  private setTitleValue(name: string): void {
    this.titleInput.value = name;
    this.titleInput.size = Math.max(name.length, 4);
  }

  private bindTitle(): void {
    const input = this.titleInput;
    const editable = !!this.host.rename;
    input.readOnly = !editable;
    this.titleEl.classList.toggle('is-editable', editable);
    let cancelled = false;
    const commit = async () => {
      const old = this.host.title?.() ?? '';
      const name = input.value.trim();
      if (cancelled || !name || name === old) {
        cancelled = false;
        this.setTitleValue(old);
        return;
      }
      const bad = name.match(/[\\/:*?"<>|#^[\]]/);
      if (bad) {
        this.host.notify?.(tr('Der Name darf kein „{0}“ enthalten.', bad[0]));
        this.setTitleValue(old);
        return;
      }
      const err = await this.host.rename?.(name);
      if (err) this.host.notify?.(err);
      this.refreshTitle();
    };
    input.addEventListener('input', () => (input.size = Math.max(input.value.length, 4)));
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        this.focus();
      } else if (e.key === 'Escape') {
        cancelled = true;
        this.focus();
      }
    });
    input.addEventListener('blur', () => void commit());
    input.addEventListener('focus', () => (cancelled = false));
    for (const type of ['pointerdown', 'dblclick', 'copy', 'cut', 'paste', 'wheel'] as const) {
      this.titleEl.addEventListener(type, (e) => e.stopPropagation());
    }
  }

  /** Feste Beschriftungen außerhalb der Werkzeugleisten (bei jedem Sprachwechsel neu). */
  private labelStatic(): void {
    this.hintEl.textContent = tr(
      'Doppelklick auf die Fläche oder Tab drücken, um ein Thema anzulegen.\n⇧ Doppelklick legt eine Textbox für Bemerkungen an.',
    );
    this.titleInput.setAttribute('aria-label', tr('Name der Mindmap'));
    this.titleEl.title = this.host.rename ? tr('Klicken, um die Mindmap umzubenennen') : '';
    this.crumbsEl.setAttribute('aria-label', tr('Ebenen der Sub-Mindmaps'));
    this.elementBar.setAttribute('aria-label', tr('Gewähltes Element'));
    this.formatBar.setAttribute('aria-label', tr('Text formatieren'));
    for (const b of this.formatBar.querySelectorAll<HTMLButtonElement>('.mm-fmt-btn')) {
      const f = FORMAT_BUTTONS.find((x) => x.kind === b.dataset.kind);
      if (!f) continue;
      b.title = f.keys ? `${tr(f.tip)} (${f.keys})` : tr(f.tip);
      b.setAttribute('aria-label', tr(f.tip));
    }
  }

  private makeHelp(): HelpLayer {
    return new HelpLayer(this.el, {
      watch: [this.toolbar, this.zoomDock, this.titleEl, this.crumbsEl, this.formatBar, this.elementBar],
      suppressed: () => !!this.popover,
    });
  }

  /** Nach einem Sprachwechsel: Werkzeugleisten, Hilfe und Mindmap neu beschriften. */
  private relabel(): void {
    this.closePopover();
    this.hideTip();
    this.help.destroy();
    this.toolbar.textContent = '';
    this.zoomDock.remove();
    this.tipEl.remove();
    this.selectionButtons = [];
    this.toggles.clear();
    this.buildToolbar();
    this.labelStatic();
    this.help = this.makeHelp();
    this.elementBarSig = '';
    this.render();
  }

  destroy(): void {
    this.resizeObserver.disconnect();
    this.help.destroy();
    for (const d of this.disposers) d();
    this.el.remove();
  }

  // ───────────────────────── Werkzeugleiste ─────────────────────────

  private buildToolbar(): void {
    const d = this.el.ownerDocument;
    const bar = this.toolbar;
    const group = (cls = '') => {
      const g = div(d, 'mm-tb-group' + (cls ? ' ' + cls : ''));
      bar.append(g);
      return g;
    };
    const sep = () => bar.append(div(d, 'mm-tb-sep'));
    const button = (
      g: HTMLElement,
      ico: string,
      tip: string,
      keys: string,
      fn: (b: HTMLButtonElement) => void,
      label?: string,
      cls = '',
    ) => {
      const b = d.createElement('button');
      b.type = 'button';
      b.className = 'mm-tb-btn' + (cls ? ' ' + cls : '');
      b.dataset.tip = tip;
      b.dataset.help = ico;
      if (keys) b.dataset.keys = keys;
      b.append(icon(d, ico));
      const l = d.createElement('span');
      l.className = label ? 'mm-tb-label' : 'mm-sr';
      l.textContent = label ?? tip;
      b.append(l);
      b.addEventListener('click', (e) => {
        e.preventDefault();
        this.hideTip();
        fn(b);
        if (!this.editing && !this.popover) this.focus();
      });
      g.append(b);
      return b;
    };
    const needSel = (b: HTMLButtonElement, scope: Scope = 'node') => {
      this.selectionButtons.push({ b, scope });
      return b;
    };
    const togglePopover = (cls: string, open: () => void) => {
      if (this.popover?.classList.contains(cls)) return this.closePopover();
      open();
    };

    // Hinzufügen
    let g = group();
    button(g, 'child', tr('Unterthema hinzufügen'), 'Tab', () => this.addChild(), tr('Unterthema'), 'mm-tb-primary');
    needSel(button(g, 'sibling', tr('Nachbarthema hinzufügen'), '↵', () => this.addSibling(), tr('Nachbar')));
    button(g, 'textbox', tr('Textbox für Bemerkungen'), tr('⇧ Doppelklick auf die Fläche'), () => this.addTextBox(), tr('Textbox'));
    sep();

    // Gestalten: Farbe und Textformat (für Themen und Textboxen)
    g = group();
    needSel(
      button(g, 'palette', tr('Farbe & Deckkraft'), tr('Rahmen, Hintergrund · auch per Rechtsklick'), (b) =>
        togglePopover('mm-style-pop', () => this.openStylePopover(b)),
      ),
      'all',
    );
    const fmt = needSel(
      button(g, 'format', tr('Textformat'), tr('Fett, Größe, Farbe …'), (b) => togglePopover('mm-format-pop', () => this.openFormatPopover(b))),
      'any',
    );
    // Beim Bearbeiten offen lassen: Auszeichnungen wirken dann auf den markierten Text
    fmt.addEventListener('pointerdown', (e) => {
      if (this.editing) e.preventDefault();
    });
    needSel(button(g, 'group', tr('Umranden'), tr('⌘G · mehrere wählen: ⇧ Klick oder ⇧ Ziehen'), () => this.groupSelected()), 'any');
    sep();

    // Thema
    g = group();
    needSel(button(g, 'check', tr('Checkbox ein/aus'), tr('⌘↵ erledigt'), () => this.toggleCheckbox(true)));
    needSel(button(g, 'note', tr('Notiz zum Thema'), '', (b) => this.openNotePopover(b)));
    needSel(button(g, 'explain', tr('Erklärung zum Begriff'), tr('Begriff :: Erklärung · ⇧↵ weiterer Stichpunkt'), () => this.editExplain()));
    needSel(button(g, 'relation', tr('Querverbindung'), tr('danach das Zielthema anklicken'), () => this.startRelate()));
    needSel(button(g, 'collapse', tr('Zweig ein-/ausklappen'), tr('Leertaste'), () => this.toggleCollapse()));
    needSel(button(g, 'trash', tr('Löschen'), tr('Entf'), () => this.deleteSelected(), undefined, 'mm-tb-danger'), 'del');
    sep();

    g = group();
    this.undoBtn = button(g, 'undo', tr('Rückgängig'), '⌘Z', () => this.undo());
    this.redoBtn = button(g, 'redo', tr('Wiederholen'), '⇧⌘Z', () => this.redo());
    sep();

    g = group();
    this.themeBtn = d.createElement('button');
    this.themeBtn.type = 'button';
    this.themeBtn.className = 'mm-tb-btn mm-tb-theme';
    this.themeBtn.dataset.tip = tr('Stilvorlage wählen');
    this.themeBtn.dataset.help = 'theme';
    this.themeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      this.hideTip();
      if (this.popover?.classList.contains('mm-theme-gallery')) return this.closePopover();
      this.openThemeGallery(this.themeBtn);
    });
    g.append(this.themeBtn);
    button(g, 'swatches', tr('Farbpalette & Transparenz'), tr('eigene Farben, Vorlagen'), (b) =>
      togglePopover('mm-palette-pop', () => this.openPaletteManager(b)),
    );
    this.toggles.set('autofocus', button(g, 'focus', tr('Autofokus'), tr('nur gewählten Zweig zeigen'), () => {
      this.autofocus = !this.autofocus;
      this.render();
    }));
    this.toggles.set('explain', button(g, 'explain-all', tr('Erklärungen zeigen'), tr('sonst beim Darüberfahren'), () => {
      this.showExplain = !this.showExplain;
      this.openExplain.clear();
      this.render();
    }));
    this.toggles.set('borders', button(g, 'borders', tr('Zweige umrahmen'), '', () =>
      this.mutate(() => (this.doc.settings.branchBorders = !this.doc.settings.branchBorders)),
    ));
    this.toggles.set('outline', button(g, 'outline', tr('Gliederung'), '', () => {
      this.showOutline = !this.showOutline;
      this.render();
    }));
    button(g, 'tidy', tr('Automatisch anordnen'), tr('setzt verschobene Themen zurück'), () => this.tidy());

    bar.append(div(d, 'mm-tb-spacer'));
    g = group();
    button(g, 'share', tr('Exportieren'), tr('PNG oder SVG'), (b) => {
      if (this.popover?.classList.contains('mm-menu')) return this.closePopover();
      this.openExportMenu(b);
    }, tr('Export'));
    if (this.host.switchToMarkdown) {
      button(g, 'markdown', tr('Als Markdown bearbeiten'), '', () => this.host.switchToMarkdown!());
    }

    // Zoom unten rechts auf der Fläche
    const dock = div(d, 'mm-zoom-dock');
    dock.dataset.help = 'zoom';
    this.zoomDock = dock;
    button(dock, 'zoom-out', tr('Verkleinern'), '⌘−', () => this.zoomBy(1 / 1.2));
    this.zoomLabel = d.createElement('button');
    this.zoomLabel.type = 'button';
    this.zoomLabel.className = 'mm-zoom-label';
    this.zoomLabel.dataset.tip = tr('Auf 100 % setzen');
    this.zoomLabel.addEventListener('click', () => this.setZoom(1));
    dock.append(this.zoomLabel);
    button(dock, 'zoom-in', tr('Vergrößern'), '⌘+', () => this.zoomBy(1.2));
    button(dock, 'fit', tr('Alles einpassen'), '', () => this.fit());
    this.viewport.append(dock);

    // eigene Tooltips mit Tastenkürzel
    this.tipEl = div(d, 'mm-tip');
    this.el.append(this.tipEl);
    const showFor = (t: HTMLElement) => {
      window.clearTimeout(this.tipTimer);
      this.tipTimer = window.setTimeout(() => this.showTip(t), this.tipEl.classList.contains('is-visible') ? 0 : 380);
    };
    // Toolbar und Elementleiste bleiben beim Neuaufbau dieselben Elemente: nur einmal binden
    const roots = this.tipsBound ? [dock] : [bar, dock, this.elementBar];
    this.tipsBound = true;
    for (const root of roots) {
      root.addEventListener('pointerover', (e) => {
        const t = (e.target as HTMLElement).closest<HTMLElement>('[data-tip]');
        if (t) showFor(t);
      });
      root.addEventListener('pointerleave', () => this.hideTip());
      root.addEventListener('pointerdown', () => this.hideTip());
    }
  }

  private showTip(t: HTMLElement): void {
    if (!t.isConnected || this.popover) return;
    const tip = this.tipEl;
    tip.textContent = t.dataset.tip ?? '';
    if (t.dataset.keys) {
      const k = this.el.ownerDocument.createElement('span');
      k.className = 'mm-tip-keys';
      k.textContent = t.dataset.keys;
      tip.append(k);
    }
    const a = t.getBoundingClientRect();
    const r = this.el.getBoundingClientRect();
    tip.classList.add('is-visible');
    const below = a.top - r.top < r.height / 2;
    const x = Math.min(Math.max(a.left + a.width / 2 - r.left - tip.offsetWidth / 2, 6), r.width - tip.offsetWidth - 6);
    tip.style.left = `${x}px`;
    tip.style.top = below ? `${a.bottom - r.top + 8}px` : `${a.top - r.top - tip.offsetHeight - 8}px`;
  }

  private hideTip(): void {
    window.clearTimeout(this.tipTimer);
    this.tipEl?.classList.remove('is-visible');
  }

  private syncToolbar(): void {
    if (!this.themeBtn) return;
    const theme = this.theme();
    const d = this.el.ownerDocument;
    this.themeBtn.textContent = '';
    this.themeBtn.append(themeDots(d, theme));
    const name = d.createElement('span');
    name.className = 'mm-tb-label';
    name.textContent = tr(theme.name);
    this.themeBtn.append(name, icon(d, 'chevron'));
    const hasNode = !!this.selectedNode();
    const hasAny = hasNode || !!this.selectedText();
    const hasAll = hasAny || !!this.selectedGroup();
    const hasDel = hasAll || !!this.selectedRelation();
    for (const { b, scope } of this.selectionButtons) {
      b.disabled = scope === 'node' ? !hasNode : scope === 'any' ? !hasAny : scope === 'all' ? !hasAll : !hasDel;
    }
    this.undoBtn.disabled = !this.undoStack.length;
    this.redoBtn.disabled = !this.redoStack.length;
    this.toggles.get('autofocus')!.classList.toggle('is-active', this.autofocus);
    this.toggles.get('explain')!.classList.toggle('is-active', this.showExplain);
    this.toggles.get('borders')!.classList.toggle('is-active', this.doc.settings.branchBorders);
    this.toggles.get('outline')!.classList.toggle('is-active', this.showOutline);
    this.zoomLabel.textContent = `${Math.round(this.view.scale * 100)} %`;
  }

  private openThemeGallery(anchor: HTMLElement): void {
    const p = this.openPopoverAt(anchor);
    p.classList.add('mm-theme-gallery');
    const d = this.el.ownerDocument;
    const current = this.theme().id;
    for (const [title, dark] of [[tr('Hell'), false], [tr('Dunkel'), true]] as const) {
      const h = div(d, 'mm-pop-head');
      h.textContent = title;
      const grid = div(d, 'mm-theme-grid');
      for (const t of THEMES.filter((x) => x.dark === dark)) {
        const b = d.createElement('button');
        b.type = 'button';
        b.className = 'mm-theme-card' + (t.id === current ? ' is-active' : '');
        const prev = div(d, 'mm-theme-preview');
        prev.style.background = t.background;
        const root = div(d, 'mm-theme-root');
        root.style.background = t.rootBg;
        root.style.borderColor = t.rootBorder;
        root.style.borderRadius = t.shape === 'pill' ? '999px' : t.shape === 'rect' ? '2px' : '5px';
        prev.append(root);
        t.palette.slice(0, 3).forEach((c, i) => {
          const leaf = div(d, 'mm-theme-leaf');
          leaf.style.top = `${12 + i * 13}px`;
          if (t.fill === 'solid') leaf.style.background = c;
          else if (t.shape === 'underline') leaf.style.borderBottom = `2px solid ${c}`;
          else {
            leaf.style.border = `1.5px solid ${c}`;
            leaf.style.background = t.fill === 'tint' ? `color-mix(in srgb, ${c} 25%, ${t.nodeBg})` : t.nodeBg;
          }
          leaf.style.borderRadius = t.shape === 'pill' ? '999px' : t.shape === 'rect' || t.shape === 'underline' ? '1px' : '3px';
          const line = div(d, 'mm-theme-line');
          line.style.top = `${16 + i * 13}px`;
          line.style.background = c;
          prev.append(line, leaf);
        });
        const note = div(d, 'mm-theme-note');
        note.style.background = `color-mix(in srgb, ${t.noteColor} 30%, ${t.nodeBg})`;
        note.style.borderColor = `color-mix(in srgb, ${t.noteColor} 55%, ${t.nodeBg})`;
        prev.append(note);
        const label = div(d, 'mm-theme-name');
        label.textContent = tr(t.name);
        b.append(prev, label);
        b.addEventListener('click', () => {
          this.mutate(() => (this.doc.settings.theme = t.id));
          this.closePopover();
          this.focus();
        });
        grid.append(b);
      }
      p.append(h, grid);
    }
  }

  private openExportMenu(anchor: HTMLElement): void {
    const p = this.openPopoverAt(anchor);
    p.classList.add('mm-menu');
    const d = this.el.ownerDocument;
    const item = (ico: string, title: string, sub: string, fn: () => void) => {
      const b = d.createElement('button');
      b.type = 'button';
      b.className = 'mm-menu-item';
      const t = div(d, 'mm-menu-text');
      const a = div(d, 'mm-menu-title');
      a.textContent = title;
      const s = div(d, 'mm-menu-sub');
      s.textContent = sub;
      t.append(a, s);
      b.append(icon(d, ico), t);
      b.addEventListener('click', () => {
        this.closePopover();
        fn();
        this.focus();
      });
      p.append(b);
    };
    item('image', tr('PNG-Bild'), tr('zum Teilen, Einfügen, Drucken'), () => void this.exportPng());
    item('vector', tr('SVG-Grafik'), tr('verlustfrei skalierbar'), () => void this.exportSvg());
  }

  private closePopover(): void {
    this.popover?.remove();
    this.popover = null;
  }

  private openPopoverAt(anchor: HTMLElement): HTMLElement {
    this.closePopover();
    const p = div(this.el.ownerDocument, 'mm-popover');
    const a = anchor.getBoundingClientRect();
    const r = this.el.getBoundingClientRect();
    p.style.top = `${a.bottom - r.top + 8}px`;
    this.el.append(p);
    this.popover = p;
    this.hideTip();
    // nach dem Füllen innerhalb der Ansicht halten
    window.requestAnimationFrame(() => {
      const left = Math.min(a.left - r.left, r.width - p.offsetWidth - 8);
      p.style.left = `${Math.max(8, left)}px`;
      // unten kein Platz (z. B. Popover an einem Element weit unten): darüber zeigen
      if (a.bottom - r.top + 8 + p.offsetHeight > r.height - 8) {
        const above = a.top - r.top - p.offsetHeight - 8;
        p.style.top = `${Math.max(8, above >= 8 ? above : r.height - p.offsetHeight - 8)}px`;
      }
    });
    p.style.left = `${Math.max(8, a.left - r.left)}px`;
    return p;
  }

  // ───────────────────────── Farbe & Deckkraft je Element ─────────────────────────

  /** Gewählte Elemente, deren Farben sich ändern lassen (das zuletzt gewählte zuerst). */
  private styleTargets(): Styleable[] {
    const ids = [...this.selection];
    if (this.selected) ids.sort((a, b) => (a === this.selected ? -1 : b === this.selected ? 1 : 0));
    const out: Styleable[] = [];
    for (const id of ids) {
      const t = findNode(this.doc, id)?.node ?? this.textBox(id) ?? this.group(id);
      if (t) out.push(t);
    }
    return out;
  }

  /** Wirksame Deckkraft eines Elements in Prozent. */
  private alphaOf(t: Styleable): number {
    if ('members' in t) return t.alpha ?? (t.fill ? 45 : 8);
    return t.alpha ?? this.opacity();
  }

  /** Rahmenfarbe, Hintergrundfarbe und Deckkraft der gewählten Elemente. */
  private openStylePopover(anchor: HTMLElement): void {
    if (!this.styleTargets().length) return this.host.notify?.(tr('Bitte zuerst ein Element auswählen.'));
    if (this.editing) this.commitEdit();
    const p = this.openPopoverAt(anchor);
    p.classList.add('mm-style-pop');
    this.fillStylePopover(p);
  }

  private fillStylePopover(p: HTMLElement): void {
    const d = this.el.ownerDocument;
    const targets = this.styleTargets();
    const first = targets[0];
    if (!first) return this.closePopover();
    p.textContent = '';
    const isGroup = 'members' in first;
    const isText = !isGroup && 'style' in first;

    // Laufende Änderung (Farbwähler, Regler): eine Undo-Stufe, Markdown erst am Ende
    let live = false;
    const preview = (fn: () => void) => {
      if (!live) this.pushUndo();
      live = true;
      fn();
      this.render();
    };
    const commit = () => {
      if (!live) return;
      live = false;
      this.emit();
      if (p.isConnected) this.fillStylePopover(p);
    };
    const apply = (fn: (t: Styleable) => void) => {
      this.mutate(() => targets.forEach(fn));
      this.fillStylePopover(p);
    };
    const head = (title: string, sub = '') => {
      const h = div(d, 'mm-pop-head');
      h.textContent = title;
      if (sub) {
        const s = d.createElement('span');
        s.className = 'mm-pop-sub';
        s.textContent = sub;
        h.append(s);
      }
      p.append(h);
      return h;
    };

    if (targets.length > 1) {
      const h = div(d, 'mm-style-count');
      h.textContent = tr('{0} Elemente gewählt', targets.length);
      p.append(h);
    }

    // ── Rahmen
    head(tr('Rahmen'), isGroup || isText ? '' : tr('mit Linie und Unterthemen'));
    p.append(
      swatchGrid(d, colorChoices(this.doc.settings.palette), first.color, (c) => apply((t) => (t.color = c)), 'mm-swatches-8', {
        live: (c) => preview(() => targets.forEach((t) => (t.color = c))),
        commit,
      }),
    );

    // ── Hintergrund
    head(tr('Hintergrund'));
    p.append(
      swatchGrid(d, FILL_CHOICES, first.fill, (c) => apply((t) => (t.fill = c)), 'mm-swatches-8', {
        live: (c) => preview(() => targets.forEach((t) => (t.fill = c))),
        commit,
      }),
    );

    // ── Deckkraft
    const opHead = head(tr('Deckkraft des Hintergrunds'));
    const own = targets.some((t) => t.alpha !== null);
    if (own) {
      const reset = d.createElement('button');
      reset.type = 'button';
      reset.className = 'mm-pal-link';
      reset.title = tr('Deckkraft wieder aus der Einstellung der Mindmap');
      reset.append(icon(d, 'reset'), d.createTextNode(tr('Standard')));
      reset.addEventListener('click', () => apply((t) => (t.alpha = null)));
      opHead.classList.add('mm-pal-head');
      opHead.append(reset);
    }
    const row = div(d, 'mm-pal-opacity');
    const range = d.createElement('input');
    range.type = 'range';
    range.min = '0';
    range.max = '100';
    range.step = '5';
    range.value = String(this.alphaOf(first));
    range.setAttribute('aria-label', tr('Deckkraft des Hintergrunds in Prozent'));
    const out = d.createElement('output');
    out.className = 'mm-pal-value';
    const show = () => {
      out.textContent = `${range.value} %`;
      range.style.setProperty('--mm-range', `${range.value}%`);
    };
    show();
    range.addEventListener('input', () => {
      show();
      const v = Number(range.value);
      preview(() => targets.forEach((t) => (t.alpha = v)));
    });
    range.addEventListener('change', commit);
    row.append(range, out);
    const hint = div(d, 'mm-pal-hint');
    hint.textContent = isGroup
      ? tr('0 % = nur Rahmen. Standard: ein zarter Hauch der Farbe.')
      : tr('0 % = nur Rahmen, 100 % = deckend. Standard: {0} % (Farbpalette & Transparenz).', this.opacity());
    p.append(row, hint);
  }

  // ───────────────────────── Leiste am gewählten Element ─────────────────────────

  /** Kleine Leiste direkt am gewählten Element: Farbe, Anheften, Umranden. */
  private syncElementBar(): void {
    const bar = this.elementBar;
    const id = this.selected;
    // beim Schreiben im Element bleibt die Leiste (unter dem Text); nicht beim Umbenennen einer Umrandung
    const show = !!id && this.editing?.kind !== 'group' && !this.picking && !this.lasso && !this.drag?.moved && !this.boxDrag?.moved;
    if (!show || !id) {
      bar.hidden = true;
      return;
    }
    const node = findNode(this.doc, id)?.node ?? null;
    const box = this.textBox(id);
    const grp = this.group(id);
    const rel = this.relation(id);
    if (!node && !box && !grp && !rel) {
      bar.hidden = true;
      return;
    }
    const multi = this.selection.size > 1;
    const pair = this.selectedPair();
    const sub = node ? (node.id === this.focusId() ? 'core' : node.sub ? 'sub' : findNode(this.doc, node.id)?.parent ? 'can' : '') : '';
    const sig = [node ? 'n' : box ? 't' : grp ? 'g' : 'r', multi, !!pair, box?.anchor ?? '', sub].join('|');
    if (sig !== this.elementBarSig || !bar.firstChild) {
      this.elementBarSig = sig;
      if (rel) this.buildRelationBar(rel);
      else this.buildElementBar(node, box, grp, multi);
    }
    // Farbpunkt zeigt Rahmen und Hintergrund des Elements
    const chip = bar.querySelector<HTMLElement>('.mm-elbar-chip i');
    if (chip) {
      if (grp) {
        chip.style.borderColor = this.groupColor(grp);
        chip.style.backgroundColor = grp.fill ?? 'transparent';
      } else {
        const el = node ? this.nodeEls.get(id) : this.textEls.get(id);
        if (el) {
          const cs = getComputedStyle(el);
          chip.style.borderColor = cs.borderTopColor;
          chip.style.backgroundColor = cs.backgroundColor;
        }
      }
    }
    bar.hidden = false;
    this.positionElementBar();
  }

  private buildElementBar(node: MindNode | null, box: TextBox | null, grp: Group | null, multi: boolean): void {
    const d = this.el.ownerDocument;
    const btn = this.elementBarButtons();
    const chip = btn(null, multi ? tr('Farbe & Deckkraft aller gewählten Elemente') : tr('Farbe & Deckkraft'), tr('Rahmen, Hintergrund'), (b) => {
      if (this.popover?.classList.contains('mm-style-pop')) return this.closePopover();
      this.openStylePopover(b);
    }, 'mm-elbar-chip');
    chip.append(d.createElement('i'));
    if (grp) {
      btn('pencil', tr('Titel ändern'), tr('Doppelklick auf den Titel'), () => this.editGroupTitle(grp.id));
      btn('ungroup', tr('Umrandung entfernen'), tr('⇧⌘G · die Elemente bleiben'), () => this.ungroup(grp.id));
      return;
    }
    if (!multi && node) {
      btn('explain', node.explain.length ? tr('Erklärung bearbeiten') : tr('Erklärung hinzufügen'), tr('Begriff :: Erklärung · ⇧↵ weiterer Stichpunkt'), () => this.editExplain(node.id));
      btn('relation', tr('Querverbindung zu einem anderen Thema'), tr('danach das Zielthema anklicken'), () => this.startRelate(node.id));
      btn('note-pin', tr('Bemerkung an dieses Thema heften'), '', () => this.addAttachedNote(node.id));
      if (node.id === this.focusId()) {
        btn('back', tr('Zurück zur übergeordneten Mindmap'), tr('Esc · ⇧⌘↑'), () => void this.leaveSub());
        btn('submap-off', tr('Sub-Mindmap auflösen'), tr('die Unterthemen stehen wieder in der übergeordneten Mindmap'), () => void this.toggleSub(node.id));
      } else if (node.sub) {
        btn('submap-open', tr('Sub-Mindmap öffnen'), tr('⇧⌘↓ · oder Klick auf das Stapel-Symbol'), () => void this.enterSub(node.id));
        btn('submap-off', tr('Sub-Mindmap auflösen'), tr('die Unterthemen stehen wieder hier'), () => void this.toggleSub(node.id));
      } else if (findNode(this.doc, node.id)?.parent) {
        btn('submap', tr('Als Kern einer Sub-Mindmap festlegen'), tr('die Unterthemen bilden eine eigene Detail-Mindmap'), () => void this.toggleSub(node.id));
      }
    }
    const pair = this.selectedPair();
    if (pair) btn('relation', tr('Die zwei Themen verbinden'), tr('vom zuerst zum zuletzt gewählten'), () => this.addRelation(pair[0], pair[1]));
    if (!multi && box) {
      if (box.anchor) btn('unpin', tr('Vom Thema lösen'), '', () => this.detachBox(box.id));
      else btn('pin', tr('An ein Thema heften'), tr('danach das Thema anklicken'), () => this.startPick(box.id));
    }
    btn('group', multi ? tr('Gewählte Elemente umranden') : tr('Umranden'), tr('⌘G · mehrere wählen: ⇧ Klick oder ⇧ Ziehen'), () => this.groupSelected());
  }

  /** Leiste an einer Querverbindung: Beschriftung, Richtung, Löschen. */
  private buildRelationBar(rel: Relation): void {
    const btn = this.elementBarButtons();
    btn('pencil', rel.label ? tr('Beschriftung ändern') : tr('Beschriften'), tr('z. B. „verursacht“ · Doppelklick'), () => this.editRelationLabel(rel.id));
    btn('swap', tr('Richtung umkehren'), '', () => this.mutate(() => ([rel.from, rel.to] = [rel.to, rel.from])));
    btn('trash', tr('Verbindung löschen'), tr('Entf'), () => this.deleteSelected(), 'mm-elbar-danger');
  }

  /** Leiste leeren und Funktion zum Anlegen ihrer Knöpfe liefern. */
  private elementBarButtons(): (ico: string | null, tip: string, keys: string, fn: (b: HTMLButtonElement) => void, cls?: string) => HTMLButtonElement {
    const d = this.el.ownerDocument;
    const bar = this.elementBar;
    bar.textContent = '';
    return (ico, tip, keys, fn, cls = '') => {
      const b = d.createElement('button');
      b.type = 'button';
      b.className = 'mm-elbar-btn' + (cls ? ' ' + cls : '');
      b.dataset.tip = tip;
      if (keys) b.dataset.keys = keys;
      b.setAttribute('aria-label', tip);
      if (ico) b.append(icon(d, ico));
      // Fokus im Textfeld lassen, sonst springt die Leiste beim Drücken weg (Bearbeiten endet)
      b.addEventListener('pointerdown', (e) => e.preventDefault());
      b.addEventListener('click', (e) => {
        e.preventDefault();
        this.hideTip();
        if (this.editing) this.commitEdit();
        fn(b);
        if (!this.editing && !this.popover) this.focus();
      });
      bar.append(b);
      return b;
    };
  }

  /** Leiste über der rechten oberen Ecke des Elements halten (darunter, wenn oben kein Platz ist). */
  private positionElementBar(): void {
    const bar = this.elementBar;
    const id = this.selected;
    if (bar.hidden || !id) return;
    const vr = this.viewport.getBoundingClientRect();
    const er = this.el.getBoundingClientRect();
    // beim Schreiben unter das Textfeld (darüber steht die Formatleiste)
    const ed = this.editing;
    if (ed && ed.id === id) {
      const a = ed.input.getBoundingClientRect();
      const below = a.bottom - er.top + 8;
      // steht die Formatleiste schon unten (oben kein Platz), kommt diese Leiste nach oben
      const fbBelow = !this.formatBar.hidden && parseFloat(this.formatBar.style.top) >= below - 1;
      const up = fbBelow || below + bar.offsetHeight > er.height - 6;
      bar.style.left = `${Math.min(Math.max(a.right - er.left - bar.offsetWidth, 6), er.width - bar.offsetWidth - 6)}px`;
      bar.style.top = `${up ? Math.max(a.top - er.top - bar.offsetHeight - 8, 6) : below}px`;
      return;
    }
    let r = this.groupRects.get(id) ?? this.rectOf(id) ?? this.relationRect(id);
    if (!r) {
      bar.hidden = true;
      return;
    }
    // Mehrfachauswahl: Leiste über die ganze Auswahl, nicht nur über das zuletzt gewählte Element
    for (const sid of this.selection) {
      const o = sid === id ? null : (this.groupRects.get(sid) ?? this.rectOf(sid));
      if (!o) continue;
      const x0 = Math.min(r.x, o.x);
      const y0 = Math.min(r.y, o.y);
      r = { x: x0, y: y0, w: Math.max(r.x + r.w, o.x + o.w) - x0, h: Math.max(r.y + r.h, o.y + o.h) - y0 };
    }
    const s = this.view.scale;
    const ox = vr.left - er.left + this.view.x;
    const oy = vr.top - er.top + this.view.y;
    const right = ox + (r.x + r.w) * s;
    const top = oy + r.y * s;
    const bottom = oy + (r.y + r.h) * s;
    const gap = this.group(id) ? 14 : 8;
    let y = top - bar.offsetHeight - gap;
    if (y < TOOLBAR_SPACE - 4) y = bottom + gap;
    const x = Math.min(Math.max(right - bar.offsetWidth, 6), er.width - bar.offsetWidth - 6);
    // an einer Querverbindung: andere Beschriftungen nicht verdecken, notfalls unter die Beschriftung
    if (this.relation(id) && y < bottom) {
      const hides = (by: number) =>
        [...this.relLayer.querySelectorAll<HTMLElement>('.mm-rel-label')].some((l) => {
          if (l.dataset.rel === id || l.style.display === 'none') return false;
          const lr = l.getBoundingClientRect();
          return (
            lr.left - er.left < x + bar.offsetWidth && lr.right - er.left > x &&
            lr.top - er.top < by + bar.offsetHeight && lr.bottom - er.top > by
          );
        });
      if (hides(y) && !hides(bottom + gap) && bottom + gap + bar.offsetHeight < er.height - 6) y = bottom + gap;
    }
    bar.style.left = `${x}px`;
    bar.style.top = `${y}px`;
  }

  // ───────────────────────── Farbpaletten ─────────────────────────

  /** Manager für eigene Farbpaletten: Farben bearbeiten, Deckkraft, Vorlagen speichern und löschen. */
  private openPaletteManager(anchor: HTMLElement): void {
    if (this.editing) this.commitEdit();
    const p = this.openPopoverAt(anchor);
    p.classList.add('mm-palette-pop');
    this.fillPaletteManager(p);
  }

  private fillPaletteManager(p: HTMLElement): void {
    const d = this.el.ownerDocument;
    const settings = this.doc.settings;
    const colors = this.theme().palette;
    const custom = !!settings.palette?.length;
    p.textContent = '';

    // Laufende Änderung (Farbwähler, Regler): eine Undo-Stufe, Markdown erst am Ende
    let live = false;
    const preview = (fn: () => void) => {
      if (!live) this.pushUndo();
      live = true;
      fn();
      this.render();
    };
    const commit = () => {
      if (!live) return;
      live = false;
      this.emit();
    };
    const setColors = (next: string[]) => {
      settings.palette = next;
      settings.paletteName = null;
    };

    // ── Zweigfarben
    const head = div(d, 'mm-pop-head mm-pal-head');
    const title = d.createElement('span');
    title.textContent = tr('Zweigfarben');
    const sub = d.createElement('span');
    sub.className = 'mm-pop-sub';
    sub.textContent = custom ? settings.paletteName ?? tr('eigene') : tr('aus der Stilvorlage');
    title.append(sub);
    head.append(title);
    if (custom) {
      const reset = d.createElement('button');
      reset.type = 'button';
      reset.className = 'mm-pal-link';
      reset.title = tr('Wieder die Farben der Stilvorlage verwenden');
      reset.append(icon(d, 'reset'), d.createTextNode(tr('Stilvorlage')));
      reset.addEventListener('click', () => {
        this.mutate(() => {
          settings.palette = null;
          settings.paletteName = null;
        });
        this.fillPaletteManager(p);
      });
      head.append(reset);
    }
    p.append(head);

    const row = div(d, 'mm-pal-colors');
    colors.forEach((c, i) => {
      const sw = d.createElement('label');
      sw.className = 'mm-pal-swatch';
      sw.style.background = c;
      sw.title = tr('Farbe {0} ändern ({1})', i + 1, c);
      const input = d.createElement('input');
      input.type = 'color';
      input.value = /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : '#888888';
      input.setAttribute('aria-label', sw.title);
      input.addEventListener('input', () => {
        const v = input.value.toUpperCase();
        sw.style.background = v;
        preview(() => {
          const next = [...this.theme().palette];
          next[i] = v;
          setColors(next);
        });
      });
      input.addEventListener('change', () => {
        commit();
        this.fillPaletteManager(p);
      });
      sw.append(input);
      if (colors.length > 1) {
        const del = d.createElement('button');
        del.type = 'button';
        del.className = 'mm-pal-remove';
        del.title = tr('Farbe entfernen');
        del.setAttribute('aria-label', tr('Farbe {0} entfernen', i + 1));
        del.append(icon(d, 'close'));
        del.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.mutate(() => setColors(colors.filter((_, j) => j !== i)));
          this.fillPaletteManager(p);
        });
        sw.append(del);
      }
      row.append(sw);
    });
    if (colors.length < MAX_PALETTE_COLORS) {
      const add = d.createElement('button');
      add.type = 'button';
      add.className = 'mm-pal-add';
      add.title = tr('Farbe hinzufügen');
      add.setAttribute('aria-label', tr('Farbe hinzufügen'));
      add.append(icon(d, 'plus'));
      add.addEventListener('click', () => {
        const next = COLOR_CHOICES.find((c) => !colors.includes(c)) ?? '#888888';
        this.mutate(() => setColors([...colors, next]));
        this.fillPaletteManager(p);
      });
      row.append(add);
    }
    const hint = div(d, 'mm-pal-hint');
    hint.textContent = tr('Klick auf eine Farbe ändert sie. Die Hauptthemen bekommen die Farben der Reihe nach.');
    p.append(row, hint);

    // ── Deckkraft
    const opHead = div(d, 'mm-pop-head mm-pal-head');
    opHead.textContent = tr('Deckkraft der Hintergründe');
    const opRow = div(d, 'mm-pal-opacity');
    const range = d.createElement('input');
    range.type = 'range';
    range.min = '0';
    range.max = '100';
    range.step = '5';
    range.value = String(this.opacity());
    range.setAttribute('aria-label', tr('Deckkraft der Hintergründe in Prozent'));
    const out = d.createElement('output');
    out.className = 'mm-pal-value';
    const show = () => {
      out.textContent = `${range.value} %`;
      range.style.setProperty('--mm-range', `${range.value}%`);
    };
    show();
    range.addEventListener('input', () => {
      show();
      preview(() => {
        const v = Number(range.value);
        settings.opacity = v >= 100 ? null : v;
      });
    });
    range.addEventListener('change', commit);
    opRow.append(range, out);
    const opHint = div(d, 'mm-pal-hint');
    opHint.textContent = tr('Gilt für Themen und Textboxen. 100 % = deckend, 0 % = nur Rahmen.');
    p.append(opHead, opRow, opHint);

    // ── Vorlagen
    if (!this.host.savePalettes) return;
    const templates = this.options.palettes ?? [];
    const tHead = div(d, 'mm-pop-head mm-pal-head');
    tHead.textContent = tr('Vorlagen');
    p.append(tHead);
    const list = div(d, 'mm-pal-list');
    if (!templates.length) {
      const empty = div(d, 'mm-pal-empty');
      empty.textContent = tr('Noch keine eigenen Vorlagen. Farben oben einstellen und unten speichern.');
      list.append(empty);
    }
    const same = (t: PaletteTemplate) =>
      custom && t.colors.join() === colors.join() && t.opacity === this.opacity();
    for (const t of templates) {
      const item = div(d, 'mm-pal-item' + (same(t) ? ' is-active' : ''));
      const apply = d.createElement('button');
      apply.type = 'button';
      apply.className = 'mm-pal-apply';
      apply.title = tr('„{0}“ auf diese Mindmap anwenden', t.name);
      const strip = div(d, 'mm-pal-strip');
      for (const c of t.colors) {
        const dot = d.createElement('i');
        dot.style.background = c;
        strip.append(dot);
      }
      const name = d.createElement('span');
      name.className = 'mm-pal-name';
      name.textContent = t.name;
      const meta = d.createElement('span');
      meta.className = 'mm-pal-meta';
      meta.textContent = t.opacity < 100 ? `${t.opacity} %` : '';
      apply.append(strip, name, meta);
      apply.addEventListener('click', () => {
        this.mutate(() => {
          settings.palette = [...t.colors];
          settings.paletteName = t.name;
          settings.opacity = t.opacity >= 100 ? null : t.opacity;
        });
        this.fillPaletteManager(p);
      });
      const del = d.createElement('button');
      del.type = 'button';
      del.className = 'mm-pal-delete';
      del.title = tr('Vorlage „{0}“ löschen', t.name);
      del.setAttribute('aria-label', del.title);
      del.append(icon(d, 'trash'));
      del.addEventListener('click', () => {
        // zweiter Klick bestätigt
        if (!del.classList.contains('is-armed')) {
          del.classList.add('is-armed');
          del.textContent = tr('Löschen?');
          window.setTimeout(() => {
            if (!del.isConnected || !del.classList.contains('is-armed')) return;
            del.classList.remove('is-armed');
            del.textContent = '';
            del.append(icon(d, 'trash'));
          }, 3000);
          return;
        }
        void this.storePalettes(templates.filter((x) => x.id !== t.id)).then(() => {
          this.host.notify?.(tr('Vorlage „{0}“ gelöscht.', t.name));
          if (p.isConnected) this.fillPaletteManager(p);
        });
      });
      item.append(apply, del);
      list.append(item);
    }
    p.append(list);

    // Speichern
    const form = d.createElement('form');
    form.className = 'mm-pal-save';
    const input = d.createElement('input');
    input.type = 'text';
    input.className = 'mm-pal-input';
    input.placeholder = tr('Name der Vorlage');
    input.maxLength = 60;
    input.value = settings.paletteName ?? '';
    input.setAttribute('aria-label', tr('Name der Vorlage'));
    const save = d.createElement('button');
    save.type = 'submit';
    save.className = 'mm-pal-submit';
    const label = () => {
      const exists = templates.some((t) => t.name.toLowerCase() === input.value.trim().toLowerCase());
      save.textContent = exists ? tr('Ersetzen') : tr('Speichern');
      save.disabled = !input.value.trim();
    };
    label();
    input.addEventListener('input', label);
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') {
        this.closePopover();
        this.focus();
      }
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = input.value.trim();
      if (!name) return;
      const existing = templates.find((t) => t.name.toLowerCase() === name.toLowerCase());
      const tpl: PaletteTemplate = { id: existing?.id ?? newPaletteId(), name, colors: [...colors], opacity: this.opacity() };
      const next = existing ? templates.map((t) => (t === existing ? tpl : t)) : [...templates, tpl];
      void this.storePalettes(next).then(() => {
        // die Mindmap merkt sich die Farben samt Namen
        this.mutate(() => {
          settings.palette = [...colors];
          settings.paletteName = name;
        });
        this.host.notify?.(existing ? tr('Vorlage „{0}“ aktualisiert.', name) : tr('Vorlage „{0}“ gespeichert.', name));
        if (p.isConnected) this.fillPaletteManager(p);
      });
    });
    form.append(input, save);
    p.append(form);
  }

  /** Offenen Paletten-Manager an den aktuellen Stand anpassen (z. B. nach Rückgängig). */
  private refreshPaletteManager(): void {
    if (this.popover?.classList.contains('mm-palette-pop')) this.fillPaletteManager(this.popover);
  }

  /** Vorlagen übernehmen und beim Host speichern. */
  private async storePalettes(list: PaletteTemplate[]): Promise<void> {
    this.options.palettes = list;
    try {
      await this.host.savePalettes?.(list);
    } catch (e) {
      this.host.notify?.(tr('Vorlagen konnten nicht gespeichert werden: {0}', (e as Error).message));
    }
  }

  /** Textformat: Auszeichnungen, Schriftgröße, Textfarbe; bei Textboxen auch Ausrichtung und Darstellung. */
  private openFormatPopover(anchor: HTMLElement): void {
    if (!this.selectedNode() && !this.selectedText()) return this.host.notify?.(tr('Bitte zuerst ein Thema oder eine Textbox auswählen.'));
    const p = this.openPopoverAt(anchor);
    p.classList.add('mm-format-pop');
    this.fillFormatPopover(p);
  }

  private fillFormatPopover(p: HTMLElement): void {
    const d = this.el.ownerDocument;
    p.textContent = '';
    const node = this.selectedNode();
    const tb = this.selectedText();
    const target = node ?? tb;
    if (!target) return this.closePopover();
    const section = (title: string, sub?: string) => {
      const sec = div(d, 'mm-fmt-section');
      const h = div(d, 'mm-pop-head');
      h.textContent = title;
      if (sub) {
        const s = d.createElement('span');
        s.className = 'mm-pop-sub';
        s.textContent = sub;
        h.append(s);
      }
      sec.append(h);
      p.append(sec);
      return sec;
    };
    const seg = (parent: HTMLElement) => {
      const s = div(d, 'mm-fmt-seg');
      parent.append(s);
      return s;
    };
    const fbtn = (parent: HTMLElement, tip: string, content: string | Element, active: boolean, fn: () => void, keep = false) => {
      const b = d.createElement('button');
      b.type = 'button';
      b.className = 'mm-fmt-btn' + (active ? ' is-active' : '');
      b.title = tip;
      b.setAttribute('aria-label', tip);
      b.setAttribute('aria-pressed', String(active));
      if (typeof content === 'string') b.textContent = content;
      else b.append(content);
      // Auszeichnungen beim Bearbeiten: Fokus und Markierung im Textfeld behalten
      if (keep) b.addEventListener('pointerdown', (e) => e.preventDefault());
      b.addEventListener('click', fn);
      parent.append(b);
      return b;
    };

    // Auszeichnung
    const marks = seg(section(tr('Auszeichnung'), this.editing ? tr('für den markierten Text') : tr('für den ganzen Text')));
    for (const f of FORMAT_BUTTONS) {
      if (f.kind === 'list' && !tb) continue;
      const b = fbtn(marks, f.keys ? `${tr(f.tip)} (${f.keys})` : tr(f.tip), formatGlyph(d, f), false, () => {
        if (f.kind === 'link' || f.kind === 'wikilink') this.closePopover();
        this.format(f.kind);
      }, true);
      b.classList.add(`mm-fmt-${f.kind}`);
    }

    // Schriftgröße
    const sizes = seg(section(tr('Schriftgröße')));
    sizes.classList.add('mm-fmt-sizes');
    const SIZES: [FontSize | null, string, string][] = [
      ['s', tr('Klein'), '0.78em'],
      [null, tr('Normal'), '0.95em'],
      ['l', tr('Groß'), '1.18em'],
      ['xl', tr('Sehr groß'), '1.42em'],
    ];
    for (const [size, label, em] of SIZES) {
      const b = fbtn(sizes, label, 'A', target.size === size, () => this.setFormat({ size }));
      b.style.fontSize = em;
    }

    // Textfarbe
    const colors = section(tr('Textfarbe'));
    colors.append(swatchGrid(d, TEXT_COLOR_CHOICES, target.textColor, (c) => this.setFormat({ textColor: c }), 'mm-swatches-small'));

    if (tb) {
      const row = div(d, 'mm-fmt-cols');
      p.append(row);
      const alignSec = section(tr('Ausrichtung'));
      const align = seg(alignSec);
      const ALIGN: [TextAlign, string, string][] = [
        ['left', 'align-left', tr('Linksbündig')],
        ['center', 'align-center', tr('Zentriert')],
        ['right', 'align-right', tr('Rechtsbündig')],
      ];
      for (const [a, ico, tip] of ALIGN) fbtn(align, tip, icon(d, ico), tb.align === a, () => this.setFormat({ align: a }));
      const styleSec = section(tr('Darstellung'));
      const st = seg(styleSec);
      const STYLES: [BoxStyle, string][] = [
        ['sticky', tr('Zettel')],
        ['outline', tr('Rahmen')],
        ['plain', tr('Nur Text')],
      ];
      for (const [v, label] of STYLES) fbtn(st, label, label, tb.style === v, () => this.setFormat({ style: v })).classList.add('mm-fmt-word');
      row.append(alignSec, styleSec);
    }
  }

  /** Format des gewählten Themas bzw. der gewählten Textbox ändern. */
  private setFormat(patch: { size?: FontSize | null; textColor?: string | null; align?: TextAlign; style?: BoxStyle }): void {
    if (this.editing) this.commitEdit();
    const node = this.selectedNode();
    const tb = this.selectedText();
    if (node) {
      this.mutate(() => {
        if ('size' in patch) node.size = patch.size ?? null;
        if ('textColor' in patch) node.textColor = patch.textColor ?? null;
      });
    } else if (tb) {
      this.mutate(() => Object.assign(tb, patch));
    }
    if (this.popover?.classList.contains('mm-format-pop')) this.fillFormatPopover(this.popover);
  }

  private openNotePopover(anchor: HTMLElement): void {
    const node = this.selectedNode();
    if (!node) return this.host.notify?.(tr('Bitte zuerst ein Thema auswählen.'));
    const p = this.openPopoverAt(anchor);
    p.classList.add('mm-note-popover');
    const d = this.el.ownerDocument;
    const label = div(d, 'mm-note-label');
    label.textContent = tr('Notiz zu „{0}“ (Markdown)', plainText(node.text) || tr('Thema'));
    const ta = d.createElement('textarea');
    ta.className = 'mm-note-input';
    ta.value = node.note;
    ta.rows = 6;
    const save = () => {
      const v = ta.value.replace(/\s+$/, '');
      if (v !== node.note) this.mutate(() => (node.note = v));
    };
    ta.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') {
        save();
        this.closePopover();
        this.focus();
      }
    });
    ta.addEventListener('blur', save);
    p.append(label, ta);
    ta.focus();
  }

  // ───────────────────────── Ereignisse ─────────────────────────

  private bindEvents(): void {
    const on = <K extends keyof HTMLElementEventMap>(
      target: HTMLElement | Document,
      type: K,
      fn: (e: HTMLElementEventMap[K]) => void,
      opts?: AddEventListenerOptions,
    ) => {
      target.addEventListener(type, fn as EventListener, opts);
      this.disposers.push(() => target.removeEventListener(type, fn as EventListener, opts));
    };

    on(this.viewport, 'pointerdown', (e) => this.onPointerDown(e));
    on(this.viewport, 'pointermove', (e) => this.onPointerMove(e));
    on(this.viewport, 'pointerup', (e) => this.onPointerUp(e));
    on(this.viewport, 'pointercancel', (e) => this.onPointerUp(e));
    on(this.viewport, 'dblclick', (e) => this.onDoubleClick(e));
    on(this.viewport, 'contextmenu', (e) => this.onContextMenu(e));
    on(this.viewport, 'wheel', (e) => this.onWheel(e), { passive: false });
    on(this.viewport, 'pointerover', (e) => this.onHover(e));
    on(this.viewport, 'pointerleave', () => this.hideExplainCard());
    on(this.viewport, 'click', (e) => {
      // Links in Themen: Klick öffnet, sonst nichts
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a.mm-link');
      if (a) e.preventDefault();
    });
    on(this.el, 'keydown', (e) => this.onKeyDown(e));
    on(this.el, 'copy', (e) => this.onCopy(e, false));
    on(this.el, 'cut', (e) => this.onCopy(e, true));
    on(this.el, 'paste', (e) => this.onPaste(e));
    on(this.el.ownerDocument, 'pointerdown', (e) => {
      if (this.popover && !this.popover.contains(e.target as Node) && !(e.target as HTMLElement).closest?.('.mm-tb-btn, .mm-zoom-dock, .mm-elbar')) {
        this.closePopover();
      }
    });
  }

  private toWorld(clientX: number, clientY: number): Point {
    const r = this.viewport.getBoundingClientRect();
    return {
      x: (clientX - r.left - this.view.x) / this.view.scale,
      y: (clientY - r.top - this.view.y) / this.view.scale,
    };
  }

  private onPointerDown(e: PointerEvent): void {
    if (e.button !== 0 && e.button !== 1) return;
    if (this.animating) return e.preventDefault();
    const t = e.target as HTMLElement;
    if (t.closest('.mm-editor')) return;
    if (this.editing) this.commitEdit();
    this.closePopover();
    this.hideExplainCard();
    this.focus();
    const multi = e.shiftKey || e.metaKey || e.ctrlKey;

    // Textbox anheften bzw. Querverbindung: das angeklickte Thema ist das Ziel
    if (this.picking) {
      const pick = this.picking;
      const target = (t.closest<HTMLElement>('.mm-node'))?.dataset.id;
      this.endPick();
      if (target && e.button === 0) {
        e.preventDefault();
        if (pick.kind === 'attach') this.attachBox(pick.id, target);
        else this.addRelation(pick.id, target);
      }
      return;
    }

    const relEl = t.closest<HTMLElement>('.mm-rel-label, .mm-rel-hit');
    if (relEl && e.button === 0) {
      e.preventDefault();
      if (multi) this.toggleSelect(relEl.dataset.rel!);
      else this.select(relEl.dataset.rel!);
      return;
    }

    const groupEl = t.closest<HTMLElement>('.mm-group-label');
    if (groupEl && e.button === 0) {
      e.preventDefault();
      if (multi) this.toggleSelect(groupEl.dataset.id!);
      else this.select(groupEl.dataset.id!);
      return;
    }

    const boxEl = t.closest<HTMLElement>('.mm-textbox');
    const box = boxEl ? this.textBox(boxEl.dataset.id!) : null;
    if (box && e.button === 0) {
      const a = t.closest<HTMLElement>('a.mm-link');
      if (a && this.host.openLink && !e.shiftKey) {
        e.preventDefault();
        this.host.openLink(a.dataset.href!, a.dataset.internal === '1', e.metaKey || e.ctrlKey);
        return;
      }
      if (multi) {
        this.toggleSelect(box.id);
        return;
      }
      this.select(box.id);
      const abs = this.boxAbs(box) ?? { x: box.x, y: box.y };
      this.boxDrag = {
        id: box.id,
        pointerId: e.pointerId,
        mode: t.closest('.mm-textbox-resize') ? 'resize' : 'move',
        startX: e.clientX,
        startY: e.clientY,
        origX: abs.x,
        origY: abs.y,
        origW: box.w,
        moved: false,
      };
      this.viewport.setPointerCapture(e.pointerId);
      return;
    }

    const nodeEl = t.closest<HTMLElement>('.mm-node');
    const id = nodeEl?.dataset.id;
    if (id && e.button === 0) {
      if (t.closest('.mm-sub-btn')) {
        e.preventDefault();
        void this.enterSub(id);
        return;
      }
      if (t.closest('.mm-back-btn')) {
        e.preventDefault();
        void this.leaveSub();
        return;
      }
      if (t.closest('.mm-toggle')) {
        e.preventDefault();
        this.select(id);
        this.toggleCollapse(id);
        return;
      }
      if (t.closest('.mm-check')) {
        e.preventDefault();
        this.select(id);
        this.toggleDone(id);
        return;
      }
      if (t.closest('.mm-ex-ind')) {
        e.preventDefault();
        this.select(id);
        this.toggleExplain(id);
        return;
      }
      const a = t.closest<HTMLElement>('a.mm-link');
      if (a && this.host.openLink && !e.shiftKey) {
        e.preventDefault();
        this.host.openLink(a.dataset.href!, a.dataset.internal === '1', e.metaKey || e.ctrlKey);
        return;
      }
      if (multi) {
        this.toggleSelect(id);
        return;
      }
      this.select(id);
      const node = findNode(this.doc, id)!.node;
      const subtree: string[] = [];
      walk([node], (n) => {
        subtree.push(n.id);
      });
      const boxes = this.doc.texts.filter((b) => b.anchor && subtree.includes(b.anchor)).map((b) => b.id);
      this.drag = { id, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false, subtree, boxes, target: null };
      this.viewport.setPointerCapture(e.pointerId);
      return;
    }
    // ⇧ Ziehen auf der Fläche: Auswahlrechteck
    if (e.shiftKey && e.button === 0) {
      const w = this.toWorld(e.clientX, e.clientY);
      this.lasso = { pointerId: e.pointerId, start: w, cur: w, moved: false };
      this.viewport.setPointerCapture(e.pointerId);
      return;
    }
    this.pan = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, origX: this.view.x, origY: this.view.y, moved: false };
    this.viewport.setPointerCapture(e.pointerId);
    this.viewport.classList.add('is-panning');
  }

  private onPointerMove(e: PointerEvent): void {
    if (this.picking?.kind === 'relate') this.drawRubber(this.toWorld(e.clientX, e.clientY));
    const lasso = this.lasso;
    if (lasso && e.pointerId === lasso.pointerId) {
      lasso.cur = this.toWorld(e.clientX, e.clientY);
      if (!lasso.moved && Math.hypot(lasso.cur.x - lasso.start.x, lasso.cur.y - lasso.start.y) * this.view.scale < 4) return;
      lasso.moved = true;
      this.elementBar.hidden = true;
      const r = rectFrom(lasso.start, lasso.cur);
      Object.assign(this.lassoEl.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
      this.lassoEl.hidden = false;
      return;
    }
    if (this.pan && e.pointerId === this.pan.pointerId) {
      const dx = e.clientX - this.pan.startX;
      const dy = e.clientY - this.pan.startY;
      if (Math.hypot(dx, dy) > 3) this.pan.moved = true;
      this.view.x = this.pan.origX + dx;
      this.view.y = this.pan.origY + dy;
      this.applyView();
      return;
    }
    const bd = this.boxDrag;
    if (bd && e.pointerId === bd.pointerId) {
      if (!bd.moved) {
        if (Math.hypot(e.clientX - bd.startX, e.clientY - bd.startY) < 4) return;
        bd.moved = true;
        this.textEls.get(bd.id)?.classList.add('is-moving');
        this.elementBar.hidden = true;
        // die Verbindungslinie einer angehefteten Box passt erst nach dem Loslassen wieder
        this.svg.querySelectorAll<SVGElement>(`[data-box="${bd.id}"]`).forEach((x) => setShown(x, false));
      }
      const el = this.textEls.get(bd.id);
      if (!el) return;
      const dx = (e.clientX - bd.startX) / this.view.scale;
      const dy = (e.clientY - bd.startY) / this.view.scale;
      if (bd.mode === 'move') {
        el.style.left = `${bd.origX + dx}px`;
        el.style.top = `${bd.origY + dy}px`;
      } else {
        el.style.width = `${clampWidth(bd.origW + dx)}px`;
      }
      return;
    }
    const drag = this.drag;
    if (!drag || e.pointerId !== drag.pointerId) return;
    const dx = (e.clientX - drag.startX) / this.view.scale;
    const dy = (e.clientY - drag.startY) / this.view.scale;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 5) return;
      drag.moved = true;
      this.el.classList.add('is-dragging');
      this.elementBar.hidden = true;
      for (const id of drag.subtree) this.nodeEls.get(id)?.classList.add('mm-dragged');
      this.svg.querySelectorAll<SVGElement>('[data-child]').forEach((p) => {
        if (drag.subtree.includes(p.dataset.child!)) setShown(p, false);
      });
      // Querverbindungen am gezogenen Zweig passen erst nach dem Loslassen wieder
      for (const r of this.doc.relations) {
        if (!drag.subtree.includes(r.from) && !drag.subtree.includes(r.to)) continue;
        this.svg.querySelectorAll<SVGElement>(`[data-rel="${r.id}"]`).forEach((x) => setShown(x, false));
        const label = this.relEls.get(r.id);
        if (label) setVisible(label, false);
      }
    }
    for (const id of drag.subtree) {
      const el = this.nodeEls.get(id);
      if (el) el.style.transform = `translate(${dx}px, ${dy}px)`;
    }
    for (const id of drag.boxes) {
      const el = this.textEls.get(id);
      if (el) el.style.transform = `translate(${dx}px, ${dy}px)`;
    }
    // Ablageziel suchen
    const w = this.toWorld(e.clientX, e.clientY);
    let target: string | null = null;
    for (const b of this.layout!.boxes.values()) {
      if (drag.subtree.includes(b.id)) continue;
      if (Math.abs(w.x - b.x) <= b.w / 2 + 6 && Math.abs(w.y - b.y) <= b.h / 2 + 6) target = b.id;
    }
    if (target !== drag.target) {
      if (drag.target) this.nodeEls.get(drag.target)?.classList.remove('mm-drop-target');
      if (target) this.nodeEls.get(target)?.classList.add('mm-drop-target');
      drag.target = target;
    }
  }

  private onPointerUp(e: PointerEvent): void {
    const lasso = this.lasso;
    if (lasso && e.pointerId === lasso.pointerId) {
      this.lasso = null;
      this.lassoEl.hidden = true;
      if (lasso.moved && e.type === 'pointerup') this.selectInRect(rectFrom(lasso.start, lasso.cur));
      else this.updateStates();
      return;
    }
    if (this.pan && e.pointerId === this.pan.pointerId) {
      if (!this.pan.moved && e.type === 'pointerup') this.select(null);
      this.pan = null;
      this.viewport.classList.remove('is-panning');
      return;
    }
    const bd = this.boxDrag;
    if (bd && e.pointerId === bd.pointerId) {
      this.boxDrag = null;
      this.textEls.get(bd.id)?.classList.remove('is-moving');
      const box = this.textBox(bd.id);
      if (!box) return;
      if (!bd.moved) {
        // Klick ohne Ziehen: gleich weiterschreiben, Schreibmarke an der Klickstelle
        if (e.type === 'pointerup' && bd.mode === 'move' && !e.shiftKey && !e.altKey && !e.metaKey && !e.ctrlKey) {
          this.startEdit(bd.id, { caret: this.caretAt(bd.id, e.clientX, e.clientY) });
        }
        return;
      }
      if (e.type === 'pointercancel') return this.render();
      const dx = (e.clientX - bd.startX) / this.view.scale;
      const dy = (e.clientY - bd.startY) / this.view.scale;
      this.mutate(() => {
        if (bd.mode === 'move') {
          this.setBoxAbs(box, { x: bd.origX + dx, y: bd.origY + dy });
        } else {
          box.w = Math.round(clampWidth(bd.origW + dx));
        }
      });
      return;
    }
    const drag = this.drag;
    if (!drag || e.pointerId !== drag.pointerId) return;
    this.drag = null;
    if (!drag.moved) {
      // Klick ohne Ziehen: direkt im Thema weiterschreiben, Schreibmarke an der Klickstelle
      if (e.type === 'pointerup' && !e.shiftKey && !e.altKey && !e.metaKey && !e.ctrlKey) {
        this.startEdit(drag.id, { caret: this.caretAt(drag.id, e.clientX, e.clientY) });
      }
      return;
    }
    this.el.classList.remove('is-dragging');
    if (drag.target) this.nodeEls.get(drag.target)?.classList.remove('mm-drop-target');
    for (const id of drag.subtree) {
      const el = this.nodeEls.get(id);
      if (el) {
        el.style.removeProperty('transform');
        el.classList.remove('mm-dragged');
      }
    }
    for (const id of drag.boxes) {
      const el = this.textEls.get(id);
      if (el) el.style.removeProperty('transform');
    }
    if (e.type === 'pointercancel') return this.render();
    const dx = (e.clientX - drag.startX) / this.view.scale;
    const dy = (e.clientY - drag.startY) / this.view.scale;
    this.drop(drag.id, drag.target, dx, dy, this.toWorld(e.clientX, e.clientY), e.altKey);
  }

  private drop(id: string, targetId: string | null, dx: number, dy: number, at: Point, reorder: boolean): void {
    const ref = findNode(this.doc, id);
    const box = this.layout?.boxes.get(id);
    if (!ref || !box) return;
    const node = ref.node;

    if (targetId) {
      const target = findNode(this.doc, targetId)!.node;
      if (contains(node, target)) return this.render();
      if (target.sub && target.id !== this.focusId()) {
        this.host.notify?.(tr('In die Sub-Mindmap „{0}“ verschoben.', plainText(target.text) || tr('Thema')));
      }
      this.mutate(() => {
        removeNode(this.doc, id);
        node.offset = null;
        node.pos = null;
        if (target.kind === 'list') setKindDeep(node, 'list');
        else if (node.kind === 'heading' && target.children.some((c) => c.kind === 'list')) setKindDeep(node, 'list');
        target.collapsed = false;
        target.children.push(node);
      });
      return;
    }

    if (!ref.parent || id === this.focusId()) {
      // Hauptthema bzw. Kern der Sub-Mindmap: frei auf der Seite platzieren
      this.mutate(() => (node.pos = { x: Math.round(box.x + dx), y: Math.round(box.y + dy) }));
      return;
    }

    if (!reorder) {
      // Thema frei verschieben, der Teilbaum wandert mit
      this.mutate(() => {
        const x = Math.round((node.offset?.x ?? 0) + dx);
        const y = Math.round((node.offset?.y ?? 0) + dy);
        node.offset = x || y ? { x, y } : null;
      });
      return;
    }

    // ⌥ beim Loslassen: innerhalb der Geschwister neu einsortieren
    const parentBox = this.layout!.boxes.get(ref.parent.id)!;
    const side = at.x >= parentBox.x ? 1 : -1;
    const siblings = ref.siblings.filter((s) => s !== node);
    const sameSide = siblings
      .map((s) => ({ s, b: this.layout!.boxes.get(s.id) }))
      .filter((x) => x.b && x.b.side === side);
    let index = siblings.length;
    const before = sameSide.find((x) => (side === 1 ? x.b!.y > at.y : x.b!.y < at.y));
    if (before) index = siblings.indexOf(before.s);
    else if (sameSide.length) index = siblings.indexOf(sameSide[sameSide.length - 1].s) + 1;
    else if (side === -1) index = siblings.length;
    else index = 0;
    if (index === ref.index && siblings.length === ref.siblings.length - 1) {
      // Position unverändert
      if (ref.siblings[index] === node) return this.render();
    }
    this.mutate(() => {
      node.offset = null;
      ref.siblings.splice(ref.index, 1);
      ref.siblings.splice(index, 0, node);
    });
  }

  /** Alle frei verschobenen Unterthemen zurück an ihre automatische Position. */
  tidy(): void {
    let moved = false;
    walk(this.doc.roots, (n) => {
      if (n.offset) moved = true;
    });
    if (!moved) return this.host.notify?.(tr('Alles ist bereits automatisch angeordnet.'));
    this.mutate(() =>
      walk(this.doc.roots, (n) => {
        n.offset = null;
      }),
    );
  }

  private onDoubleClick(e: MouseEvent): void {
    const t = e.target as HTMLElement;
    if (this.animating) return;
    if (t.closest('.mm-editor, .mm-toggle, .mm-check, .mm-ex-ind, .mm-textbox-resize, .mm-sub-btn, .mm-back-btn')) return;
    const relEl = t.closest<HTMLElement>('.mm-rel-label, .mm-rel-hit');
    if (relEl) {
      if (!this.editing) this.editRelationLabel(relEl.dataset.rel!);
      return;
    }
    const groupEl = t.closest<HTMLElement>('.mm-group-label');
    if (groupEl) {
      if (!this.editing) this.editGroupTitle(groupEl.dataset.id!);
      return;
    }
    const nodeEl = t.closest<HTMLElement>('.mm-node, .mm-textbox');
    if (nodeEl) {
      if (!this.editing) this.startEdit(nodeEl.dataset.id!, { caret: this.caretAt(nodeEl.dataset.id!, e.clientX, e.clientY) });
      return;
    }
    const w = this.toWorld(e.clientX, e.clientY);
    // ⇧ Doppelklick: Textbox für Bemerkungen an dieser Stelle
    if (e.shiftKey) return this.addTextBox({ x: w.x - 24, y: w.y - 18 });
    // In einer Sub-Mindmap: neues Unterthema des Kerns an dieser Stelle
    const core = this.focusNode();
    if (core) return this.addChildAt(core, w);
    // Neues freies Hauptthema an dieser Stelle (mehrere Mindmaps pro Seite)
    const node = createNode('', 'heading');
    node.pos = { x: Math.round(w.x), y: Math.round(w.y) };
    this.mutate(() => this.doc.roots.push(node));
    this.select(node.id);
    this.startEdit(node.id, { isNew: true });
  }

  /** Rechtsklick auf ein Element: Farbe & Deckkraft direkt am Element. */
  private onContextMenu(e: MouseEvent): void {
    const t = e.target as HTMLElement;
    if (t.closest('.mm-editor') || this.animating) return;
    const el = t.closest<HTMLElement>('.mm-node, .mm-textbox, .mm-group-label');
    const id = el?.dataset.id;
    if (!el || !id) return;
    e.preventDefault();
    if (this.editing) this.commitEdit();
    if (!this.selection.has(id)) this.select(id);
    else {
      this.selected = id;
      this.updateStates();
    }
    this.openStylePopover(el);
  }

  private onWheel(e: WheelEvent): void {
    e.preventDefault();
    if (this.animating) return;
    if (e.ctrlKey || e.metaKey) {
      const r = this.viewport.getBoundingClientRect();
      this.zoomAt(this.view.scale * Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
    } else {
      this.view.x -= e.deltaX;
      this.view.y -= e.deltaY;
      this.applyView();
    }
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (this.editing || (e.target as HTMLElement).closest('.mm-popover, select')) return;
    if (this.animating) {
      e.preventDefault();
      return;
    }
    const mod = e.metaKey || e.ctrlKey;
    const key = e.key;
    const box = this.selectedText();
    const grp = this.selectedGroup();
    const rel = this.selectedRelation();
    let handled = true;

    if (this.picking && key === 'Escape') this.endPick();
    else if (mod && key.toLowerCase() === 'g') e.shiftKey ? this.ungroup() : this.groupSelected();
    else if (mod && key.toLowerCase() === 'z') e.shiftKey ? this.redo() : this.undo();
    else if (mod && !e.shiftKey && this.selected && (key.toLowerCase() === 'b' || key.toLowerCase() === 'i')) {
      this.format(key.toLowerCase() === 'b' ? 'bold' : 'italic');
    }
    else if (mod && key.toLowerCase() === 'y') this.redo();
    else if (mod && key === 'Enter') this.toggleDone();
    // ⇧⌘↓ in die Sub-Mindmap hinein, ⇧⌘↑ eine Ebene zurück
    else if (mod && e.shiftKey && key === 'ArrowDown') void this.enterSub();
    else if (mod && e.shiftKey && key === 'ArrowUp') void this.leaveSub();
    else if (mod && (key === 'ArrowUp' || key === 'ArrowDown')) this.moveSibling(key === 'ArrowUp' ? -1 : 1);
    else if (mod && (key === '=' || key === '+')) this.zoomBy(1.2);
    else if (mod && key === '-') this.zoomBy(1 / 1.2);
    else if (mod) handled = false;
    else if (grp) handled = this.onGroupKey(e, grp);
    else if (rel) handled = this.onRelationKey(e, rel);
    else if (box) handled = this.onTextBoxKey(e, box);
    else if (key === 'Tab') e.shiftKey ? this.selectParent() : this.addChild();
    else if (key === 'Enter') this.addSibling(e.shiftKey);
    else if (key === 'F2') this.selected && this.startEdit(this.selected);
    else if (key === ' ') this.toggleCollapse();
    else if (key === 'Delete' || key === 'Backspace') this.deleteSelected();
    // Esc: erst die Auswahl aufheben, dann eine Ebene zurück
    else if (key === 'Escape' && (this.selected || !this.focusStack.length)) this.select(null);
    else if (key === 'Escape') void this.leaveSub();
    else if (key.startsWith('Arrow')) this.navigate(key.slice(5).toLowerCase() as 'up' | 'down' | 'left' | 'right');
    else if (key.length === 1 && !e.altKey && this.selected) this.startEdit(this.selected, { append: key });
    else handled = false;

    if (handled) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  /** Tasten bei gewählter Umrandung: Enter/F2 = Titel, Entf = Umrandung entfernen. */
  private onGroupKey(e: KeyboardEvent, g: Group): boolean {
    const key = e.key;
    if (key === 'Enter' || key === 'F2') this.editGroupTitle(g.id);
    else if (key === 'Delete' || key === 'Backspace') this.deleteSelected();
    else if (key === 'Escape') this.select(null);
    else return false;
    return true;
  }

  /** Tasten bei gewählter Querverbindung: Enter/F2/Tippen = Beschriftung, Entf = löschen. */
  private onRelationKey(e: KeyboardEvent, rel: Relation): boolean {
    const key = e.key;
    if (key === 'Enter' || key === 'F2') this.editRelationLabel(rel.id);
    else if (key === 'Delete' || key === 'Backspace') this.deleteSelected();
    else if (key === 'Escape') this.select(null);
    else if (key.length === 1 && !e.altKey) this.editRelationLabel(rel.id, false, key);
    else if (key === 'Tab' || key === ' ' || key.startsWith('Arrow')) {
      // nichts tun, aber den Fokus behalten
    } else return false;
    return true;
  }

  /** Tasten bei gewählter Textbox: Pfeile verschieben, Enter/F2/Tippen bearbeiten. */
  private onTextBoxKey(e: KeyboardEvent, box: TextBox): boolean {
    const key = e.key;
    if (key === 'Enter' || key === 'F2') this.startEdit(box.id);
    else if (key === 'Delete' || key === 'Backspace') this.deleteSelected();
    else if (key === 'Escape') this.select(null);
    else if (key.startsWith('Arrow')) {
      const step = e.shiftKey ? 10 : 1;
      const dx = key === 'ArrowLeft' ? -step : key === 'ArrowRight' ? step : 0;
      const dy = key === 'ArrowUp' ? -step : key === 'ArrowDown' ? step : 0;
      this.mutate(() => {
        box.x += dx;
        box.y += dy;
      });
    } else if (key === 'Tab' || key === ' ') {
      // nichts tun, aber den Fokus behalten
    } else if (key.length === 1 && !e.altKey) this.startEdit(box.id, { append: key });
    else return false;
    return true;
  }

  private onCopy(e: ClipboardEvent, cut: boolean): void {
    if (this.editing || (e.target as HTMLElement).closest('.mm-popover')) return;
    const box = this.selectedText();
    if (box && e.clipboardData) {
      e.preventDefault();
      e.clipboardData.setData('text/plain', box.text);
      if (cut) this.deleteSelected();
      return;
    }
    const node = this.selectedNode();
    if (!node || !e.clipboardData) return;
    e.preventDefault();
    e.clipboardData.setData('text/plain', subtreeToMarkdown(node));
    if (cut) this.deleteSelected();
  }

  private onPaste(e: ClipboardEvent): void {
    if (this.editing || (e.target as HTMLElement).closest('.mm-popover')) return;
    const text = e.clipboardData?.getData('text/plain');
    if (!text?.trim()) return;
    e.preventDefault();
    const box = this.selectedText();
    if (box) {
      // in die gewählte Textbox einfügen
      const add = text.replace(/\r\n?/g, '\n').replace(/\s+$/, '');
      this.mutate(() => (box.text = box.text ? `${box.text}\n${add}` : add));
      return;
    }
    const nodes = textToNodes(text);
    const parent = this.selectedNode();
    this.mutate(() => {
      if (parent) {
        const asList = parent.kind === 'list' || parent.children.some((c) => c.kind === 'list');
        for (const n of nodes) {
          if (asList) setKindDeep(n, 'list');
          parent.children.push(n);
        }
        parent.collapsed = false;
      } else if (this.focusNode()) {
        const core = this.focusNode()!;
        for (const n of nodes) if (core.kind === 'list') setKindDeep(n, 'list');
        core.children.push(...nodes);
      } else {
        for (const n of nodes) n.kind = 'heading';
        this.doc.roots.push(...nodes);
      }
    });
    if (nodes[0]) this.select(nodes[0].id);
  }

  // ───────────────────────── Bearbeiten ─────────────────────────

  private snapshot(): string {
    const { roots, texts, groups, relations, settings, preamble } = this.doc;
    return JSON.stringify({ roots, texts, groups, relations, settings, preamble });
  }

  private restore(snap: string): void {
    const s = JSON.parse(snap) as Pick<MindDoc, 'roots' | 'texts' | 'groups' | 'relations' | 'settings' | 'preamble'>;
    this.doc = { ...this.doc, ...s };
    this.selection = new Set([...this.selection].filter((id) => this.exists(id)));
    if (this.selected && !this.exists(this.selected)) this.selected = [...this.selection].pop() ?? null;
    if (this.picking && !this.exists(this.picking.id)) this.endPick();
  }

  /** Gibt es ein Thema, eine Textbox, Umrandung oder Querverbindung mit dieser ID? */
  private exists(id: string): boolean {
    return !!(findNode(this.doc, id) || this.textBox(id) || this.group(id) || this.relation(id));
  }

  private pushUndo(): void {
    this.undoStack.push(this.snapshot());
    if (this.undoStack.length > MAX_HISTORY) this.undoStack.shift();
    this.redoStack = [];
  }

  private mutate(fn: () => void, recordUndo = true): void {
    if (recordUndo) this.pushUndo();
    fn();
    this.render();
    this.emit();
  }

  private emit(): void {
    const md = serializeMarkdown(this.doc);
    if (md === this.lastMarkdown) return;
    this.lastMarkdown = md;
    this.host.onChange(md);
  }

  undo(): void {
    const snap = this.undoStack.pop();
    if (!snap) return;
    this.redoStack.push(this.snapshot());
    this.restore(snap);
    this.render();
    this.emit();
    this.refreshPaletteManager();
  }

  redo(): void {
    const snap = this.redoStack.pop();
    if (!snap) return;
    this.undoStack.push(this.snapshot());
    this.restore(snap);
    this.render();
    this.emit();
    this.refreshPaletteManager();
  }

  private selectedNode(): MindNode | null {
    return this.selected ? (findNode(this.doc, this.selected)?.node ?? null) : null;
  }

  private textBox(id: string | null): TextBox | null {
    return id ? (this.doc.texts.find((t) => t.id === id) ?? null) : null;
  }

  private selectedText(): TextBox | null {
    return this.textBox(this.selected);
  }

  private group(id: string | null): Group | null {
    return id ? (this.doc.groups.find((g) => g.id === id) ?? null) : null;
  }

  private selectedGroup(): Group | null {
    return this.group(this.selected);
  }

  private relation(id: string | null): Relation | null {
    return id ? (this.doc.relations.find((r) => r.id === id) ?? null) : null;
  }

  private selectedRelation(): Relation | null {
    return this.relation(this.selected);
  }

  /** Genau zwei Themen gewählt: [zuerst, zuletzt gewählt] */
  private selectedPair(): [string, string] | null {
    const ids = [...this.selection];
    if (ids.length !== 2 || !ids.every((id) => findNode(this.doc, id))) return null;
    const last = this.selected === ids[0] ? ids[0] : ids[1];
    return [last === ids[0] ? ids[1] : ids[0], last];
  }

  /** Neutrale Rahmenfarbe einer Umrandung ohne eigene Farbe. */
  private groupColor(g: Group): string {
    return g.color ?? (this.theme().dark ? '#94A3B8' : '#64748B');
  }

  // ───────────────────────── Angeheftete Textboxen ─────────────────────────

  /**
   * Bezugspunkt einer Textbox: Mitte ihres Themas (angeheftet) bzw. Seitenursprung.
   * null, wenn das Thema gerade nicht sichtbar ist (eingeklappter Zweig).
   */
  private anchorPoint(t: TextBox): Point | null {
    // freie Box: nur in der Mindmap-Ebene sichtbar, in der sie angelegt wurde
    if (!t.anchor) return this.boxScope(t) === this.focusId() ? { x: 0, y: 0 } : null;
    const b = this.layout?.boxes.get(t.anchor);
    return b ? { x: b.x, y: b.y } : null;
  }

  /** Linke obere Ecke einer Textbox auf der Seite (null = ausgeblendet). */
  private boxAbs(t: TextBox): Point | null {
    const a = this.anchorPoint(t);
    return a ? { x: a.x + t.x, y: a.y + t.y } : null;
  }

  private setBoxAbs(t: TextBox, p: Point): void {
    const a = this.anchorPoint(t) ?? { x: 0, y: 0 };
    t.x = Math.round(p.x - a.x);
    t.y = Math.round(p.y - a.y);
  }

  /** Textbox an ein Thema heften: sie bleibt, wo sie ist, wandert aber künftig mit dem Thema. */
  private attachBox(boxId: string, nodeId: string): void {
    const box = this.textBox(boxId);
    if (!box || !this.layout?.boxes.has(nodeId)) return;
    const abs = this.boxAbs(box) ?? { x: box.x, y: box.y };
    this.mutate(() => {
      box.anchor = nodeId;
      this.setBoxAbs(box, abs);
    });
    this.select(boxId);
    const title = plainText(findNode(this.doc, nodeId)?.node.text ?? '') || tr('Thema');
    this.host.notify?.(tr('Textbox an „{0}“ geheftet.', title));
  }

  private detachBox(boxId: string): void {
    const box = this.textBox(boxId);
    if (!box?.anchor) return;
    const abs = this.boxAbs(box) ?? { x: box.x, y: box.y };
    this.mutate(() => {
      box.anchor = null;
      box.scope = this.focusId();
      box.x = Math.round(abs.x);
      box.y = Math.round(abs.y);
    });
  }

  /** Thema anklicken, an das die Textbox geheftet werden soll (bzw. Ziel der Querverbindung). */
  private startPick(id: string, kind: PickState['kind'] = 'attach'): void {
    if (this.editing) this.commitEdit();
    this.closePopover();
    this.picking = { kind, id };
    this.viewport.classList.add('is-picking');
    this.pickHint.textContent =
      kind === 'attach'
        ? tr('Thema anklicken, an das die Textbox gehört  ·  Esc bricht ab')
        : tr('Zielthema anklicken  ·  Esc bricht ab');
    this.pickHint.hidden = false;
    this.elementBar.hidden = true;
  }

  private endPick(): void {
    if (!this.picking) return;
    this.picking = null;
    this.rubberEl?.remove();
    this.rubberEl = null;
    this.viewport.classList.remove('is-picking');
    this.pickHint.hidden = true;
    this.updateStates();
  }

  /** Gestrichelte Linie vom Ausgangsthema zur Maus, solange das Ziel gesucht wird. */
  private drawRubber(to: Point): void {
    const b = this.picking ? this.layout?.boxes.get(this.picking.id) : null;
    if (!b) return;
    if (!this.rubberEl || !this.rubberEl.isConnected) {
      this.rubberEl = this.svg.ownerDocument.createElementNS<'path'>(SVG_NS, 'path');
      this.rubberEl.setAttribute('class', 'mm-rel-rubber');
      this.svg.append(this.rubberEl);
    }
    const a = edgePoint({ x: b.x - b.w / 2, y: b.y - b.h / 2, w: b.w, h: b.h }, to, 4);
    this.rubberEl.setAttribute('d', `M${a.x},${a.y} L${to.x},${to.y}`);
  }

  // ───────────────────────── Querverbindungen ─────────────────────────

  /** Querverbindung vom gewählten Thema: danach das Ziel anklicken. */
  startRelate(id = this.selected): void {
    if (!id || !findNode(this.doc, id)) return this.host.notify?.(tr('Bitte zuerst ein Thema auswählen.'));
    const pair = this.selectedPair();
    if (pair) return this.addRelation(pair[0], pair[1]);
    this.select(id);
    this.startPick(id, 'relate');
  }

  /** Neue Querverbindung; danach gleich die Beschriftung eingeben. */
  addRelation(from: string, to: string): void {
    if (from === to) return this.host.notify?.(tr('Ein Thema lässt sich nicht mit sich selbst verbinden.'));
    if (!findNode(this.doc, from) || !findNode(this.doc, to)) return;
    const existing = this.doc.relations.find((r) => r.from === from && r.to === to);
    if (existing) {
      this.select(existing.id);
      return this.host.notify?.(tr('Diese Verbindung gibt es schon.'));
    }
    const rel = createRelation(from, to);
    this.mutate(() => this.doc.relations.push(rel));
    this.select(rel.id);
    this.editRelationLabel(rel.id, true);
  }

  /** Beschriftung einer Querverbindung bearbeiten (z. B. „verursacht“). */
  editRelationLabel(id: string, isNew = false, append = ''): void {
    this.cancelEdit();
    const rel = this.relation(id);
    const geo = this.relGeo.get(id);
    if (!rel || !geo) return;
    this.selected = id;
    this.selection = new Set([id]);
    const d = this.el.ownerDocument;
    const input = d.createElement('textarea');
    input.className = 'mm-editor mm-editor-group mm-editor-rel';
    input.value = rel.label + append;
    input.placeholder = tr('Beschriftung, z. B. verursacht');
    input.rows = 1;
    input.spellcheck = true;
    input.style.left = `${geo.mid.x}px`;
    input.style.top = `${geo.mid.y}px`;
    input.style.setProperty('--group', this.relationColor());
    this.relEls.get(id)?.classList.add('mm-is-editing');
    this.stage.append(input);
    this.editing = { id, kind: 'relation', input, isNew, done: false };
    this.updateStates();
    const autosize = () => (input.style.width = `${Math.max(input.value.length, input.placeholder.length * (input.value ? 0 : 1), 6) + 2}ch`);
    input.addEventListener('input', autosize);
    autosize();
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        this.commitEdit();
        this.focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this.cancelEdit(true);
        this.focus();
      }
    });
    input.addEventListener('blur', () => this.commitEdit());
    input.focus({ preventScroll: true });
    if (append) input.setSelectionRange(input.value.length, input.value.length);
    else input.select();
  }

  private commitRelationEdit(ed: EditState): void {
    const rel = this.relation(ed.id);
    const label = ed.input.value.replace(/\s+/g, ' ').trim();
    ed.input.remove();
    this.relEls.get(ed.id)?.classList.remove('mm-is-editing');
    // eine gerade gezogene Verbindung bekommt für die Beschriftung keinen eigenen Undo-Schritt
    if (rel && label !== rel.label) this.mutate(() => (rel.label = label), !ed.isNew);
    else this.render();
  }

  /** Neutrale Farbe der Querverbindungen. */
  private relationColor(): string {
    return this.theme().dark ? '#A5B4C8' : '#5B6B82';
  }

  /** Rechteck an der Beschriftung (bzw. Mitte) einer Querverbindung, für die Leiste. */
  private relationRect(id: string): Rect | null {
    const geo = this.relGeo.get(id);
    if (!geo) return null;
    const el = this.relEls.get(id);
    if (el && el.style.display !== 'none') {
      return { x: parseFloat(el.style.left), y: parseFloat(el.style.top), w: el.offsetWidth, h: el.offsetHeight };
    }
    return { x: geo.mid.x - 10, y: geo.mid.y - 10, w: 20, h: 20 };
  }

  // ───────────────────────── Erklärungen ─────────────────────────

  /** Erklärung eingeben: Thema bearbeiten, „ :: “ wird angehängt. */
  editExplain(id = this.selected): void {
    const node = id ? findNode(this.doc, id)?.node : null;
    if (!node || !id) return this.host.notify?.(tr('Bitte zuerst ein Thema auswählen.'));
    this.select(id);
    this.startEdit(id, { append: node.explain.length ? '' : ' :: ' });
  }

  /** Erklärung eines Themas auf- oder zuklappen (nur Ansicht, nicht gespeichert). */
  private toggleExplain(id: string): void {
    if (this.showExplain) {
      this.showExplain = false;
      walk(this.doc.roots, (n) => {
        if (n.explain.length && n.id !== id) this.openExplain.add(n.id);
      });
    } else if (this.openExplain.has(id)) this.openExplain.delete(id);
    else this.openExplain.add(id);
    this.hideExplainCard();
    this.render();
  }

  /** Maus über einem Thema mit verdeckter Erklärung: nach kurzer Pause die Karte zeigen. */
  private onHover(e: PointerEvent): void {
    const el = (e.target as Element).closest?.<HTMLElement>('.mm-node');
    const id = el?.dataset.id ?? null;
    if (id === this.exHover) return;
    this.hideExplainCard();
    this.exHover = id;
    if (!id || !el!.classList.contains('mm-has-explain') || el!.classList.contains('mm-ex-open')) return;
    this.exTimer = window.setTimeout(() => this.showExplainCard(id), 260);
  }

  private showExplainCard(id: string): void {
    const node = findNode(this.doc, id)?.node;
    const b = this.layout?.boxes.get(id);
    if (!node || !b || !node.explain.length || this.drag?.moved || this.pan || this.lasso || this.picking) return;
    if (this.editing?.id === id) return;
    const d = this.el.ownerDocument;
    const card = this.exCard;
    card.textContent = '';
    const ctx = { resolveImage: (link: string) => this.host.resolveImage?.(link) ?? null };
    for (const p of node.explain) {
      const li = div(d, 'mm-ex-li');
      renderInline(p, li, ctx);
      card.append(li);
    }
    card.style.setProperty('--branch', b.color);
    card.style.minWidth = `${Math.min(Math.max(b.w, 140), 260)}px`;
    card.hidden = false;
    card.style.left = `${b.x - card.offsetWidth / 2}px`;
    card.style.top = `${b.y + b.h / 2 + 8}px`;
  }

  private hideExplainCard(): void {
    window.clearTimeout(this.exTimer);
    this.exHover = null;
    this.exCard.hidden = true;
  }

  /** Neue Textbox neben dem Thema, gleich daran geheftet. */
  addAttachedNote(nodeId: string): void {
    if (this.editing) this.commitEdit();
    const b = this.layout?.boxes.get(nodeId);
    if (!b) return;
    const w = 200;
    const left = b.depth > 0 && b.side === -1;
    const box = createTextBox(Math.round(left ? -b.w / 2 - 28 - w : b.w / 2 + 28), Math.round(-b.h / 2 - 58));
    box.w = w;
    box.anchor = nodeId;
    this.mutate(() => this.doc.texts.push(box));
    this.select(box.id);
    this.startEdit(box.id, { isNew: true });
  }

  // ───────────────────────── Umrandungen ─────────────────────────

  /** Gewählte Themen und Textboxen umranden; im Markdown bekommen die Themen ein gemeinsames Tag. */
  groupSelected(): void {
    if (this.editing) this.commitEdit();
    const members = [...this.selection].filter((id) => findNode(this.doc, id) || this.textBox(id));
    if (!members.length) {
      return this.host.notify?.(tr('Bitte zuerst Themen oder Textboxen auswählen (mehrere mit ⇧ Klick oder ⇧ Ziehen).'));
    }
    const titles = new Set(this.doc.groups.map((g) => g.title.toLowerCase()));
    let title = tr('Gruppe');
    for (let i = 2; titles.has(title.toLowerCase()); i++) title = `Gruppe ${i}`;
    const g = createGroup(title, members);
    this.mutate(() => this.doc.groups.push(g));
    this.select(g.id);
    this.editGroupTitle(g.id, true);
  }

  /** Umrandung entfernen; die Elemente bleiben. */
  ungroup(id = this.selected): void {
    const g = this.group(id);
    if (!g) return;
    this.mutate(() => this.doc.groups.splice(this.doc.groups.indexOf(g), 1));
    this.select(null);
  }

  /** Titel einer Umrandung bearbeiten (wird im Markdown zum Tag). */
  editGroupTitle(id: string, isNew = false): void {
    this.cancelEdit();
    const g = this.group(id);
    const el = this.groupEls.get(id);
    if (!g || !el || el.style.display === 'none') return;
    this.selected = id;
    this.selection = new Set([id]);
    const d = this.el.ownerDocument;
    const input = d.createElement('textarea');
    input.className = 'mm-editor mm-editor-group';
    input.value = g.title;
    input.rows = 1;
    input.spellcheck = true;
    input.style.left = el.style.left;
    input.style.top = el.style.top;
    input.style.minWidth = `${Math.max(el.offsetWidth, 90)}px`;
    input.style.setProperty('--group', this.groupColor(g));
    el.classList.add('mm-is-editing');
    this.stage.append(input);
    this.editing = { id, kind: 'group', input, isNew, done: false };
    this.updateStates();
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        this.commitEdit();
        this.focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this.cancelEdit(true);
        this.focus();
      }
    });
    input.addEventListener('blur', () => this.commitEdit());
    input.focus({ preventScroll: true });
    input.select();
  }

  private commitGroupEdit(ed: EditState): void {
    const g = this.group(ed.id);
    const title = ed.input.value.replace(/\s+/g, ' ').trim();
    ed.input.remove();
    this.groupEls.get(ed.id)?.classList.remove('mm-is-editing');
    if (g && title && title !== g.title) this.mutate(() => (g.title = title), !ed.isNew);
    else this.render();
  }

  /** Alle Elemente, die das Rechteck berühren, zur Auswahl hinzufügen. */
  private selectInRect(r: Rect): void {
    const hit = (b: Rect) => b.x < r.x + r.w && b.x + b.w > r.x && b.y < r.y + r.h && b.y + b.h > r.y;
    const ids: string[] = [];
    for (const id of this.layout?.order ?? []) {
      const b = this.rectOf(id);
      if (b && hit(b)) ids.push(id);
    }
    for (const t of this.doc.texts) {
      const b = this.rectOf(t.id);
      if (b && hit(b)) ids.push(t.id);
    }
    for (const id of ids) this.selection.add(id);
    if (ids.length) this.selected = ids[ids.length - 1];
    this.updateStates();
  }

  /** Element zur Auswahl hinzufügen oder daraus entfernen (⇧ Klick). */
  private toggleSelect(id: string): void {
    // Umrandungen lassen sich nicht mit Themen mischen
    const single = (x: string | null) => !!(this.group(x) || this.relation(x));
    if (single(id) || single(this.selected)) return this.select(this.selected === id ? null : id);
    if (this.selection.has(id)) {
      this.selection.delete(id);
      if (this.selected === id) this.selected = [...this.selection].pop() ?? null;
    } else {
      this.selection.add(id);
      this.selected = id;
    }
    this.updateStates();
  }

  /** Neue Textbox für Bemerkungen; ohne Position mitten in der sichtbaren Fläche. */
  addTextBox(at?: Point): void {
    if (this.editing) this.commitEdit();
    let p = at;
    if (!p) {
      const vw = this.viewport.clientWidth;
      const vh = this.viewport.clientHeight;
      p = {
        x: (vw / 2 - this.view.x) / this.view.scale - 110,
        y: ((vh + TOOLBAR_SPACE) / 2 - this.view.y) / this.view.scale - 30,
      };
      // nicht genau auf eine vorhandene Textbox legen
      const taken = this.doc.texts.map((t) => this.boxAbs(t)).filter((q): q is Point => !!q);
      while (taken.some((q) => Math.abs(q.x - p!.x) < 12 && Math.abs(q.y - p!.y) < 12)) {
        p.x += 24;
        p.y += 24;
      }
    }
    const box = createTextBox(Math.round(p.x), Math.round(p.y));
    box.scope = this.focusId();
    this.mutate(() => this.doc.texts.push(box));
    this.select(box.id);
    this.startEdit(box.id, { isNew: true });
  }

  select(id: string | null): void {
    this.selected = id;
    this.selection = new Set(id ? [id] : []);
    this.updateStates();
    if (id) this.ensureVisible(id);
  }

  private selectParent(): void {
    const ref = this.selected ? findNode(this.doc, this.selected) : null;
    if (ref?.parent && ref.node.id !== this.focusId()) this.select(ref.parent.id);
  }

  addChild(): void {
    const parent = this.selectedNode() ?? this.focusNode();
    if (!parent) {
      const node = createNode('', 'heading');
      if (this.doc.roots.length) {
        const b = this.layout!.bounds;
        node.pos = { x: Math.round(b.minX + 80), y: Math.round(b.maxY + 120) };
      }
      this.mutate(() => this.doc.roots.push(node));
      this.select(node.id);
      this.startEdit(node.id, { isNew: true });
      return;
    }
    const depth = findNode(this.doc, parent.id)!.depth;
    const last = parent.children[parent.children.length - 1];
    const kind = last ? last.kind : parent.kind === 'heading' && depth === 0 ? 'heading' : 'list';
    const node = createNode('', kind);
    if (last) node.ordered = last.ordered;
    this.mutate(() => {
      parent.collapsed = false;
      parent.children.push(node);
    });
    this.select(node.id);
    this.startEdit(node.id, { isNew: true });
  }

  addSibling(before = false): void {
    const ref = this.selected ? findNode(this.doc, this.selected) : null;
    if (!ref || !ref.parent || ref.node.id === this.focusId()) return this.addChild();
    const node = createNode('', ref.node.kind);
    node.ordered = ref.node.ordered;
    if (ref.node.checked !== null) node.checked = false;
    this.mutate(() => ref.siblings.splice(ref.index + (before ? 0 : 1), 0, node));
    this.select(node.id);
    this.startEdit(node.id, { isNew: true });
  }

  deleteSelected(): void {
    if (this.selection.size > 1) {
      const ids = [...this.selection];
      this.mutate(() => {
        for (const id of ids) {
          const g = this.group(id);
          const t = this.textBox(id);
          const r = this.relation(id);
          if (g) this.doc.groups.splice(this.doc.groups.indexOf(g), 1);
          else if (t) this.doc.texts.splice(this.doc.texts.indexOf(t), 1);
          else if (r) this.doc.relations.splice(this.doc.relations.indexOf(r), 1);
          else removeNode(this.doc, id);
        }
      });
      this.select(null);
      return;
    }
    if (this.selectedGroup()) return this.ungroup();
    const rel = this.selectedRelation();
    if (rel) {
      this.mutate(() => this.doc.relations.splice(this.doc.relations.indexOf(rel), 1));
      this.select(null);
      return;
    }
    const box = this.selectedText();
    if (box) {
      this.mutate(() => this.doc.texts.splice(this.doc.texts.indexOf(box), 1));
      this.select(null);
      return;
    }
    const ref = this.selected ? findNode(this.doc, this.selected) : null;
    if (!ref) return;
    const next = ref.siblings[ref.index + 1] ?? ref.siblings[ref.index - 1] ?? ref.parent;
    this.mutate(() => ref.siblings.splice(ref.index, 1));
    this.select(next?.id ?? null);
  }

  private moveSibling(dir: -1 | 1): void {
    const ref = this.selected ? findNode(this.doc, this.selected) : null;
    if (!ref) return;
    const to = ref.index + dir;
    if (to < 0 || to >= ref.siblings.length) return;
    this.mutate(() => {
      ref.siblings.splice(ref.index, 1);
      ref.siblings.splice(to, 0, ref.node);
    });
  }

  toggleCollapse(id = this.selected): void {
    const node = id ? findNode(this.doc, id)?.node : null;
    if (!node || !node.children.length) return;
    this.mutate(() => (node.collapsed = !node.collapsed));
  }

  /** Checkbox hinzufügen/entfernen. */
  toggleCheckbox(remove = false): void {
    const node = this.selectedNode();
    if (!node) return;
    this.mutate(() => (node.checked = node.checked === null ? false : remove ? null : !node.checked));
  }

  /** Erledigt umschalten (legt die Checkbox bei Bedarf an). */
  toggleDone(id = this.selected): void {
    const node = id ? findNode(this.doc, id)?.node : null;
    if (!node) return;
    this.mutate(() => (node.checked = node.checked === null ? false : !node.checked));
  }

  private navigate(dir: 'up' | 'down' | 'left' | 'right'): void {
    if (!this.layout) return;
    const cur = this.selected ? this.layout.boxes.get(this.selected) : null;
    if (!cur) {
      const first = this.scopeRoots()[0];
      if (first) this.select(first.id);
      return;
    }
    let best: Box | null = null;
    let bestScore = Infinity;
    for (const b of this.layout.boxes.values()) {
      if (b.id === cur.id) continue;
      const dx = b.x - cur.x;
      const dy = b.y - cur.y;
      const primary = dir === 'left' ? -dx : dir === 'right' ? dx : dir === 'up' ? -dy : dy;
      const ortho = dir === 'left' || dir === 'right' ? Math.abs(dy) : Math.abs(dx);
      if (primary <= 1) continue;
      const score = primary + ortho * 2.5;
      if (score < bestScore) {
        bestScore = score;
        best = b;
      }
    }
    if (best) this.select(best.id);
  }

  /** Zeichenposition im Markdown-Text eines Themas, die einem Klickpunkt entspricht. */
  private caretAt(id: string, x: number, y: number): number | undefined {
    const box = this.textBox(id);
    const raw = box ? box.text : findNode(this.doc, id)?.node.text;
    const textEl = (box ? this.textEls.get(id) : this.nodeEls.get(id))?.querySelector('.mm-text');
    if (!raw || !textEl) return undefined;
    const d = this.el.ownerDocument;
    const hit = caretFromPoint(d, x, y);
    if (!hit || !textEl.contains(hit.node)) return undefined;
    const range = d.createRange();
    range.setStart(textEl, 0);
    range.setEnd(hit.node, hit.offset);
    return rawOffset(raw, textEl.textContent ?? '', range.toString().length);
  }

  /**
   * Thema bearbeiten. Der vorhandene Text bleibt immer erhalten:
   * `caret` setzt die Schreibmarke (sonst ans Ende), `append` hängt getippte Zeichen an.
   */
  startEdit(id: string, opts: EditOptions = {}): void {
    this.cancelEdit();
    if (this.textBox(id)) return this.startTextEdit(id, opts);
    const node = findNode(this.doc, id)?.node;
    const el = this.nodeEls.get(id);
    if (!node || !el) return;
    this.selected = id;
    this.updateStates();
    const d = this.el.ownerDocument;
    const input = d.createElement('textarea');
    input.className = 'mm-editor';
    // Erklärung steht mit im Feld: „Begriff :: Punkt 1“, weitere Punkte als neue Zeilen (⇧↵)
    input.value = node.text + (node.explain.length ? ` :: ${node.explain.join('\n')}` : '') + (opts.append ?? '');
    input.placeholder = this.isScopeRoot(id) ? tr('Zentrales Thema') : tr('Thema  ·  oder Begriff :: Erklärung');
    input.rows = 1;
    input.spellcheck = true;
    const box = this.layout!.boxes.get(id)!;
    input.style.left = `${box.x - box.w / 2}px`;
    input.style.top = `${box.y - box.h / 2}px`;
    input.style.minWidth = `${Math.max(box.w, 80)}px`;
    input.style.minHeight = `${box.h}px`;
    const cs = getComputedStyle(el);
    for (const p of ['font', 'padding', 'borderRadius', 'textAlign', 'lineHeight', 'letterSpacing', 'color', 'backgroundColor'] as const) {
      input.style[p] = cs[p];
    }
    if (isTransparent(cs.backgroundColor)) input.style.backgroundColor = this.theme().nodeBg;
    input.style.setProperty('--branch', box.color);
    el.classList.add('mm-is-editing');
    this.hideExplainCard();
    this.stage.append(input);
    this.editing = { id, kind: 'node', input, isNew: !!opts.isNew, done: false };

    const autosize = () => {
      input.style.height = `${measureHeight(input)}px`;
      this.positionFormatBar();
    };
    input.addEventListener('input', autosize);
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (this.formatShortcut(e)) return;
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        this.commitEdit();
        this.focus();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        this.commitEdit();
        this.focus();
        e.shiftKey ? this.addSibling() : this.addChild();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this.cancelEdit(true);
        this.focus();
      }
    });
    input.addEventListener('blur', () => this.commitEdit());
    this.finishStartEdit(id, input, opts, autosize);
  }

  /** Gemeinsamer Schluss von startEdit: Fokus, Schreibmarke, Formatleiste. */
  private finishStartEdit(id: string, input: HTMLTextAreaElement, opts: EditOptions, autosize: () => void): void {
    input.focus({ preventScroll: true });
    if (opts.selectAll) input.select();
    else {
      const caret = Math.min(opts.caret ?? input.value.length, input.value.length);
      input.setSelectionRange(caret, caret);
    }
    this.ensureVisible(id);
    this.showFormatBar();
    autosize();
    this.syncElementBar();
  }

  /** Textbox bearbeiten: mehrzeilig, Enter = neue Zeile, Esc oder ⌘↵ = fertig. */
  private startTextEdit(id: string, opts: EditOptions): void {
    const box = this.textBox(id);
    const el = this.textEls.get(id);
    if (!box || !el) return;
    this.selected = id;
    this.updateStates();
    const d = this.el.ownerDocument;
    const input = d.createElement('textarea');
    input.className = 'mm-editor mm-editor-text';
    input.value = box.text + (opts.append ?? '');
    input.rows = 2;
    input.spellcheck = true;
    input.placeholder = 'Bemerkung …';
    const abs = this.boxAbs(box) ?? { x: box.x, y: box.y };
    input.style.left = `${abs.x}px`;
    input.style.top = `${abs.y}px`;
    input.style.width = `${box.w}px`;
    input.style.minHeight = `${el.offsetHeight}px`;
    const cs = getComputedStyle(el);
    for (const p of ['font', 'padding', 'borderRadius', 'textAlign', 'lineHeight', 'letterSpacing', 'color', 'backgroundColor'] as const) {
      input.style[p] = cs[p];
    }
    if (isTransparent(cs.backgroundColor)) input.style.backgroundColor = this.theme().nodeBg;
    el.classList.add('mm-is-editing');
    this.stage.append(input);
    this.editing = { id, kind: 'text', input, isNew: !!opts.isNew, done: false };

    const autosize = () => {
      input.style.height = `${measureHeight(input) + 4}px`;
      this.positionFormatBar();
    };
    input.addEventListener('input', autosize);
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (this.formatShortcut(e)) return;
      if (e.key === 'Escape' || (e.key === 'Enter' && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        this.commitEdit();
        this.focus();
      } else if (e.key === 'Tab') {
        // Tab rückt Aufzählungen ein, ⇧Tab aus
        e.preventDefault();
        indentLines(input, e.shiftKey);
      }
    });
    input.addEventListener('blur', () => this.commitEdit());
    this.finishStartEdit(id, input, opts, autosize);
  }

  private commitEdit(): void {
    const ed = this.editing;
    if (!ed || ed.done) return;
    ed.done = true;
    this.editing = null;
    this.hideFormatBar();
    if (ed.kind === 'text') return this.commitTextEdit(ed);
    if (ed.kind === 'group') return this.commitGroupEdit(ed);
    if (ed.kind === 'relation') return this.commitRelationEdit(ed);
    const node = findNode(this.doc, ed.id)?.node;
    const { text, explain } = parseNodeInput(ed.input.value);
    ed.input.remove();
    this.nodeEls.get(ed.id)?.classList.remove('mm-is-editing');
    if (!node) return;
    if (text !== node.text || explain.join('\n') !== node.explain.join('\n')) {
      this.mutate(() => {
        node.text = text;
        node.explain = explain;
      }, !ed.isNew);
    } else this.render();
  }

  private commitTextEdit(ed: EditState): void {
    const box = this.textBox(ed.id);
    const text = ed.input.value.replace(/\s+$/, '').replace(/^\s*\n/, '');
    ed.input.remove();
    this.textEls.get(ed.id)?.classList.remove('mm-is-editing');
    if (!box) return;
    if (!text.trim()) {
      // leere Textbox verschwindet; eine gerade erst angelegte ohne eigenen Undo-Schritt
      if (ed.isNew && this.undoStack.length) {
        this.restore(this.undoStack.pop()!);
        this.selected = null;
        this.render();
        this.emit();
      } else {
        this.mutate(() => this.doc.texts.splice(this.doc.texts.indexOf(box), 1));
        this.selected = null;
        this.updateStates();
      }
      return;
    }
    if (text !== box.text) this.mutate(() => (box.text = text), !ed.isNew);
    else this.render();
  }

  /** Bearbeitung verwerfen; ein gerade neu angelegtes leeres Thema wird entfernt. */
  private cancelEdit(userCancelled = false): void {
    const ed = this.editing;
    if (!ed || ed.done) return;
    ed.done = true;
    this.editing = null;
    this.hideFormatBar();
    ed.input.remove();
    const els = ed.kind === 'text' ? this.textEls : ed.kind === 'group' ? this.groupEls : ed.kind === 'relation' ? this.relEls : this.nodeEls;
    els.get(ed.id)?.classList.remove('mm-is-editing');
    if (ed.kind === 'group' || ed.kind === 'relation') return this.updateStates();
    if (ed.kind === 'text') return;
    if (userCancelled && ed.isNew) {
      const ref = findNode(this.doc, ed.id);
      if (ref && !ref.node.text) {
        const snap = this.undoStack.pop();
        if (snap) {
          this.restore(snap);
          this.selected = ref.parent?.id ?? null;
          this.render();
          this.emit();
        }
      }
    }
  }

  // ───────────────────────── Textformat ─────────────────────────

  /**
   * Auszeichnung anwenden. Beim Bearbeiten auf den markierten Text (ohne Markierung
   * wird ein Platzhalter eingefügt), sonst auf den ganzen Text des gewählten Elements.
   */
  format(kind: FormatKind): void {
    let temporary = false;
    if (!this.editing) {
      if (!this.selected) return;
      if (kind === 'list' && !this.selectedText()) return;
      this.startEdit(this.selected, { selectAll: true });
      if (!this.editing) return;
      // ein Weblink braucht noch die Adresse: dann im Bearbeiten bleiben
      temporary = kind !== 'link';
    }
    const ed = this.editing;
    const input = ed.input;
    if (kind === 'list') {
      if (ed.kind === 'text') toggleList(input);
    } else if (kind === 'link') insertLink(input);
    else if (temporary && !input.value.trim()) {
      // leerer Text: nichts auszuzeichnen
    } else if (kind === 'wikilink') wrapSelection(input, '[[', ']]', '');
    else wrapSelection(input, MARKS[kind], MARKS[kind], '');
    input.dispatchEvent(new Event('input'));
    if (temporary) {
      this.commitEdit();
      this.focus();
    }
  }

  /** Tastenkürzel im Textfeld; true, wenn behandelt. */
  private formatShortcut(e: KeyboardEvent): boolean {
    if (!(e.metaKey || e.ctrlKey) || e.altKey || e.isComposing) return false;
    const k = e.key.toLowerCase();
    let kind: FormatKind | null = null;
    if (!e.shiftKey && k === 'b') kind = 'bold';
    else if (!e.shiftKey && k === 'i') kind = 'italic';
    else if (!e.shiftKey && k === 'k') kind = 'link';
    else if (e.shiftKey && k === 'x') kind = 'strike';
    else if (e.shiftKey && k === 'h') kind = 'highlight';
    if (!kind) return false;
    e.preventDefault();
    this.format(kind);
    return true;
  }

  private buildFormatBar(): void {
    const d = this.el.ownerDocument;
    const bar = this.formatBar;
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', tr('Text formatieren'));
    for (const f of FORMAT_BUTTONS) {
      const b = d.createElement('button');
      b.type = 'button';
      b.className = `mm-fmt-btn mm-fmt-${f.kind}`;
      b.dataset.kind = f.kind;
      b.title = f.keys ? `${tr(f.tip)} (${f.keys})` : tr(f.tip);
      b.setAttribute('aria-label', tr(f.tip));
      b.append(formatGlyph(d, f));
      // Fokus und Markierung im Textfeld behalten
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
      });
      b.addEventListener('click', (e) => {
        e.preventDefault();
        this.format(f.kind);
      });
      bar.append(b);
      if (f.kind === 'highlight' || f.kind === 'code') bar.append(div(d, 'mm-fmt-sep'));
    }
    for (const type of ['pointerdown', 'dblclick', 'wheel'] as const) bar.addEventListener(type, (e) => e.stopPropagation());
  }

  private showFormatBar(): void {
    const ed = this.editing;
    if (!ed) return this.hideFormatBar();
    const list = this.formatBar.querySelector<HTMLElement>('.mm-fmt-list');
    if (list) list.hidden = ed.kind !== 'text';
    this.formatBar.hidden = false;
    this.positionFormatBar();
  }

  private hideFormatBar(): void {
    this.formatBar.hidden = true;
  }

  /** Formatleiste über dem Textfeld halten (unter dem Textfeld, wenn oben kein Platz ist). */
  private positionFormatBar(): void {
    const ed = this.editing;
    const bar = this.formatBar;
    if (!ed || bar.hidden) return;
    const a = ed.input.getBoundingClientRect();
    const r = this.el.getBoundingClientRect();
    const left = Math.min(Math.max(a.left - r.left, 6), r.width - bar.offsetWidth - 6);
    let top = a.top - r.top - bar.offsetHeight - 8;
    if (top < TOOLBAR_SPACE - 4) top = a.bottom - r.top + 8;
    bar.style.left = `${left}px`;
    bar.style.top = `${top}px`;
    this.positionElementBar();
  }

  // ───────────────────────── Ansicht ─────────────────────────

  private applyView(): void {
    this.stage.style.transform = `translate(${this.view.x}px, ${this.view.y}px) scale(${this.view.scale})`;
    this.zoomLabel.textContent = `${Math.round(this.view.scale * 100)} %`;
    if (this.editing) this.positionFormatBar();
    this.positionElementBar();
  }

  private zoomAt(scale: number, sx: number, sy: number): void {
    const s = Math.min(3, Math.max(0.15, scale));
    const wx = (sx - this.view.x) / this.view.scale;
    const wy = (sy - this.view.y) / this.view.scale;
    this.view.scale = s;
    this.view.x = sx - wx * s;
    this.view.y = sy - wy * s;
    this.applyView();
  }

  zoomBy(f: number): void {
    this.zoomAt(this.view.scale * f, this.viewport.clientWidth / 2, this.viewport.clientHeight / 2);
  }

  setZoom(s: number): void {
    this.zoomAt(s, this.viewport.clientWidth / 2, this.viewport.clientHeight / 2);
  }

  fit(): void {
    const v = this.fitView();
    if (!v) return;
    this.view = v;
    this.applyView();
  }

  /** Ansicht, in die die ganze (gezeigte) Mindmap passt; null = nichts einzupassen. */
  private fitView(): View | null {
    if (!this.layout || this.isEmpty()) return null;
    const { minX, minY, maxX, maxY } = this.layout.bounds;
    const vw = this.viewport.clientWidth;
    const vh = this.viewport.clientHeight;
    if (!vw || !vh) return null;
    // oben Platz für die schwebende Werkzeugleiste lassen
    const pad = 40;
    const top = TOOLBAR_SPACE;
    const s = Math.min(1.5, Math.max(0.15, Math.min((vw - pad * 2) / (maxX - minX || 1), (vh - pad - top) / (maxY - minY || 1))));
    return { scale: s, x: vw / 2 - ((minX + maxX) / 2) * s, y: (vh + top - pad) / 2 - ((minY + maxY) / 2) * s };
  }

  /** Erstes Hauptthema mittig; passt alles hinein, wenn die Mindmap zu groß ist. */
  private centerView(): void {
    const v = this.homeView();
    if (!v) return;
    this.needsCenter = false;
    this.view = v;
    this.applyView();
  }

  /** Ausgangsansicht der gezeigten Ebene (wie centerView), ohne sie anzuwenden. */
  private homeView(): View | null {
    const vw = this.viewport.clientWidth;
    const vh = this.viewport.clientHeight;
    if (!vw || !vh) return null;
    if (!this.layout || this.isEmpty()) return { x: vw / 2, y: vh / 2, scale: 1 };
    const { minX, minY, maxX, maxY } = this.layout.bounds;
    if (maxX - minX > vw - 80 || maxY - minY > vh - 40 - TOOLBAR_SPACE) return this.fitView();
    return { x: vw / 2 - (minX + maxX) / 2, y: (vh + TOOLBAR_SPACE - 40) / 2 - (minY + maxY) / 2, scale: 1 };
  }

  private isEmpty(): boolean {
    return !this.layout?.boxes.size && !this.doc.texts.length;
  }

  /** Rechteck (linke obere Ecke, Größe) eines Themas oder einer Textbox auf der Seite. */
  private rectOf(id: string): Rect | null {
    const b = this.layout?.boxes.get(id);
    if (b) return { x: b.x - b.w / 2, y: b.y - b.h / 2, w: b.w, h: b.h };
    const t = this.textBox(id);
    const el = this.textEls.get(id);
    const abs = t ? this.boxAbs(t) : null;
    return t && el && abs ? { x: abs.x, y: abs.y, w: t.w, h: el.offsetHeight } : null;
  }

  private ensureVisible(id: string): void {
    const b = this.groupRects.get(id) ?? this.rectOf(id);
    if (!b) return;
    const vw = this.viewport.clientWidth;
    const vh = this.viewport.clientHeight;
    const s = this.view.scale;
    const left = b.x * s + this.view.x;
    const right = (b.x + b.w) * s + this.view.x;
    const top = b.y * s + this.view.y;
    const bottom = (b.y + b.h) * s + this.view.y;
    const m = 30;
    if (left < m) this.view.x += m - left;
    else if (right > vw - m) this.view.x -= right - (vw - m);
    if (top < TOOLBAR_SPACE) this.view.y += TOOLBAR_SPACE - top;
    else if (bottom > vh - m) this.view.y -= bottom - (vh - m);
    this.applyView();
  }

  // ───────────────────────── Sub-Mindmaps ─────────────────────────

  /** Kernthema der gezeigten Sub-Mindmap (null = oberste Ebene). */
  private focusId(): string | null {
    return this.focusStack.length ? this.focusStack[this.focusStack.length - 1].id : null;
  }

  private focusNode(): MindNode | null {
    const id = this.focusId();
    return id ? (findNode(this.doc, id)?.node ?? null) : null;
  }

  /** Hauptthemen der gezeigten Ebene: oben alle, in einer Sub-Mindmap nur ihr Kern. */
  private scopeRoots(): MindNode[] {
    const core = this.focusNode();
    return core ? [core] : this.doc.roots;
  }

  /**
   * Zeigt ein Thema in der gezeigten Ebene keine Unterthemen? Eingeklappte Zweige
   * und Kerne von Sub-Mindmaps – außer dem Kern, der gerade offen ist.
   */
  private closed = (n: MindNode): boolean => n.id !== this.focusId() && (n.collapsed || n.sub);

  /** Hauptthema der gezeigten Ebene (oben ein Hauptthema, in einer Sub-Mindmap ihr Kern)? */
  private isScopeRoot(id: string): boolean {
    const f = this.focusId();
    return f ? f === id : this.doc.roots.some((r) => r.id === id);
  }

  /** Kerne der Sub-Mindmaps von oben bis zu der Ebene, in der das Thema steht. */
  private scopeChain(id: string): string[] {
    const parents = new Map<string, MindNode | null>();
    walk(this.doc.roots, (n, p) => {
      parents.set(n.id, p);
    });
    const chain: string[] = [];
    for (let p = parents.get(id) ?? null; p; p = parents.get(p.id) ?? null) if (p.sub) chain.unshift(p.id);
    return chain;
  }

  /** Ebene einer freien Textbox (Kern ihrer Sub-Mindmap oder null); fällt bei aufgelösten Sub-Mindmaps nach oben. */
  private boxScope(t: TextBox): string | null {
    const ref = t.scope ? findNode(this.doc, t.scope) : null;
    if (!ref) return null;
    if (ref.node.sub) return ref.node.id;
    return this.scopeChain(ref.node.id).pop() ?? null;
  }

  /**
   * Geöffnete Ebenen prüfen (z. B. nach Rückgängig oder einer Änderung von außen):
   * gelöschte oder aufgelöste Kerne fallen weg. true = Ebene hat sich geändert.
   */
  private validateScope(): boolean {
    let focus: string | null = null;
    for (let i = this.focusStack.length - 1; i >= 0 && !focus; i--) {
      if (findNode(this.doc, this.focusStack[i].id)?.node.sub) focus = this.focusStack[i].id;
    }
    const chain = focus ? [...this.scopeChain(focus), focus] : [];
    if (chain.length === this.focusStack.length && chain.every((id, i) => this.focusStack[i].id === id)) return false;
    const views = new Map(this.focusStack.map((e) => [e.id, e.view]));
    this.focusStack = chain.map((id) => ({ id, view: views.get(id) ?? null }));
    if (this.selected && !this.layoutHasAfterScope(this.selected)) {
      this.selected = null;
      this.selection.clear();
    }
    return true;
  }

  /** Steht das Element in der (neuen) gezeigten Ebene? Grobe Prüfung vor dem Anordnen. */
  private layoutHasAfterScope(id: string): boolean {
    if (!findNode(this.doc, id)) return true;
    const f = this.focusId();
    const chain = this.scopeChain(id);
    return f ? chain[chain.length - 1] === f || id === f : !chain.length;
  }

  /** Thema zum Kern einer Sub-Mindmap machen bzw. die Sub-Mindmap wieder auflösen. */
  async toggleSub(id = this.selected): Promise<void> {
    const ref = id ? findNode(this.doc, id) : null;
    if (!ref || this.animating) return;
    const node = ref.node;
    const title = plainText(node.text) || tr('Thema');
    if (node.sub) {
      // gerade geöffnet: erst in die Ebene darüber zurück
      const at = this.focusStack.findIndex((e) => e.id === node.id);
      if (at >= 0) await this.leaveSub(this.focusStack.length - at);
      this.mutate(() => (node.sub = false));
      this.select(node.id);
      this.host.notify?.(tr('Sub-Mindmap „{0}“ aufgelöst: die Unterthemen stehen wieder hier.', title));
      return;
    }
    if (!ref.parent) return this.host.notify?.(tr('Ein Hauptthema kann kein Kern einer Sub-Mindmap sein.'));
    this.mutate(() => {
      node.sub = true;
      node.collapsed = false;
    });
    this.select(node.id);
    this.host.notify?.(tr('„{0}“ ist jetzt Kern einer Sub-Mindmap. Klick auf das Stapel-Symbol zoomt hinein.', title));
  }

  /** In die Sub-Mindmap eines Themas wechseln (animiert hineinzoomen). */
  async enterSub(id = this.selected): Promise<void> {
    const node = id ? findNode(this.doc, id)?.node : null;
    if (!node?.sub || this.animating || node.id === this.focusId()) return;
    const parentChain = this.scopeChain(node.id);
    const cur = this.focusStack.map((e) => e.id);
    if (parentChain.length !== cur.length || parentChain.some((x, i) => x !== cur[i])) {
      return this.goToScope([...parentChain, node.id]);
    }
    const saved = { ...this.view };
    await this.transition(node.id, () => this.focusStack.push({ id: node.id, view: saved }), () => this.homeView(), node.id);
  }

  /** Eine oder mehrere Ebenen zurück in die übergeordnete Mindmap (animiert herauszoomen). */
  async leaveSub(levels = 1): Promise<void> {
    if (!this.focusStack.length || this.animating) return;
    const n = Math.max(1, Math.min(levels, this.focusStack.length));
    const from = this.focusId()!;
    const target = this.focusStack[this.focusStack.length - n];
    await this.transition(
      from,
      () => (this.focusStack.length -= n),
      () => target.view ?? this.homeView(),
      target.id,
    );
  }

  /** Element zeigen und wählen; liegt es in einer anderen Ebene, dorthin wechseln. */
  async reveal(id: string): Promise<void> {
    if (this.animating) return;
    const box = this.textBox(id);
    let chain: string[] | null = null;
    if (box) {
      const s = box.anchor ? null : this.boxScope(box);
      chain = box.anchor ? this.scopeChain(box.anchor) : s ? [...this.scopeChain(s), s] : [];
    } else if (findNode(this.doc, id)) chain = this.scopeChain(id);
    if (chain) await this.goToScope(chain);
    this.select(id);
  }

  /** Zu einer Ebene wechseln: eine Ebene tiefer oder höher mit Zoomfahrt, sonst direkt. */
  private async goToScope(chain: string[]): Promise<void> {
    const cur = this.focusStack.map((e) => e.id);
    const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);
    if (same(chain, cur)) return;
    if (chain.length === cur.length + 1 && same(chain.slice(0, -1), cur)) return this.enterSub(chain[chain.length - 1]);
    if (chain.length < cur.length && same(chain, cur.slice(0, chain.length))) return this.leaveSub(cur.length - chain.length);
    const views = new Map(this.focusStack.map((e) => [e.id, e.view]));
    this.focusStack = chain.map((id) => ({ id, view: views.get(id) ?? null }));
    this.selected = null;
    this.selection.clear();
    this.render();
    this.centerView();
  }

  /**
   * Ebenenwechsel mit Zoomfahrt: zuerst auf das Kernthema zufahren, während alles
   * andere ausblendet; dann die neue Ebene zeichnen, mit dem Kern an derselben
   * Stelle des Bildschirms, und auf ihre Ausgangsansicht zurückfahren, während
   * ihre Themen einblenden.
   */
  private async transition(fromId: string, switchScope: () => void, targetView: () => View | null, toId: string): Promise<void> {
    if (this.editing) this.commitEdit();
    this.closePopover();
    this.hideExplainCard();
    this.endPick();
    this.selected = null;
    this.selection.clear();
    this.animating = true;
    const vp = this.viewport;
    vp.classList.add('mm-diving');
    this.updateStates();
    const vw = vp.clientWidth;
    const vh = vp.clientHeight;
    const motion = vw > 0 && vh > 0 && !this.reducedMotion();
    // Bildmitte (unter der Werkzeugleiste) und Breite des Kerns beim Umschalten
    const center = { x: vw / 2, y: (vh + TOOLBAR_SPACE - 40) / 2 };
    let handoff = 0;
    try {
      const a = this.layout?.boxes.get(fromId);
      const fromEl = this.nodeEls.get(fromId);
      if (motion && a) {
        handoff = Math.min(vw * 0.42, Math.max(240, a.w * this.view.scale * 1.8));
        fromEl?.classList.add('mm-dive-focus');
        vp.classList.add('mm-dive-hide');
        const s = handoff / a.w;
        await this.tweenView({ scale: s, x: center.x - a.x * s, y: center.y - a.y * s }, 420, easeInOut);
      }
      // neue Ebene unsichtbar zeichnen (ohne Übergang), dann einblenden
      vp.classList.add('mm-dive-hide', 'mm-dive-instant');
      fromEl?.classList.remove('mm-dive-focus');
      switchScope();
      this.render();
      const b = this.layout?.boxes.get(toId);
      const target = targetView() ?? { ...this.view };
      const toEl = this.nodeEls.get(toId);
      if (motion && handoff && b) {
        const s = handoff / b.w;
        this.view = { scale: s, x: center.x - b.x * s, y: center.y - b.y * s };
        this.applyView();
        toEl?.classList.add('mm-dive-focus');
        void vp.offsetWidth;
        vp.classList.remove('mm-dive-instant', 'mm-dive-hide');
        await this.tweenView(target, 560, easeOut);
        toEl?.classList.remove('mm-dive-focus');
      } else {
        this.view = { ...target };
        this.applyView();
      }
    } finally {
      vp.classList.remove('mm-diving', 'mm-dive-hide', 'mm-dive-instant');
      this.animating = false;
      this.needsCenter = false;
    }
    // Kern kurz hervorheben: hier geht es weiter
    const landed = this.nodeEls.get(toId);
    if (landed && motion) {
      landed.classList.remove('mm-dive-landed');
      void landed.offsetWidth;
      landed.classList.add('mm-dive-landed');
      landed.addEventListener('animationend', () => landed.classList.remove('mm-dive-landed'), { once: true });
    }
    this.updateStates();
    this.focus();
  }

  /** Ansicht weich verschieben und zoomen; beim Zoomen um den Punkt, der auf dem Bildschirm stehen bleibt. */
  private tweenView(to: View, ms: number, ease: (t: number) => number): Promise<void> {
    const from = { ...this.view };
    const win = this.el.ownerDocument.defaultView ?? window;
    const ds = from.scale - to.scale;
    const fixed = Math.abs(ds) > from.scale * 1e-4 ? { x: (to.x - from.x) / ds, y: (to.y - from.y) / ds } : null;
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        win.clearTimeout(timer);
        this.view = { ...to };
        this.applyView();
        resolve();
      };
      // falls die Ansicht verborgen ist und keine Bilder mehr kommen
      const timer = win.setTimeout(finish, ms + 300);
      const t0 = win.performance.now();
      const step = (now: number) => {
        if (done) return;
        const k = Math.min(1, Math.max(0, (now - t0) / ms));
        if (k >= 1) return finish();
        const e = ease(k);
        if (fixed) {
          const s = from.scale * Math.pow(to.scale / from.scale, e);
          this.view = { scale: s, x: from.x + fixed.x * (from.scale - s), y: from.y + fixed.y * (from.scale - s) };
        } else {
          this.view = { scale: from.scale, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e };
        }
        this.applyView();
        win.requestAnimationFrame(step);
      };
      win.requestAnimationFrame(step);
    });
  }

  private reducedMotion(): boolean {
    return !!this.el.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }

  /** Pfad der geöffneten Sub-Mindmaps oben links („Übersicht › Kern › …“), jede Stufe anklickbar. */
  private renderCrumbs(): void {
    const el = this.crumbsEl;
    const names = this.focusStack.map((e) => plainText(findNode(this.doc, e.id)?.node.text ?? '') || tr('Thema'));
    const sig = this.focusStack.map((e) => e.id).join('/') + '|' + names.join('\u0000');
    if (sig === this.crumbsSig) return;
    this.crumbsSig = sig;
    el.textContent = '';
    el.hidden = !this.focusStack.length;
    if (el.hidden) return;
    const d = el.ownerDocument;
    const levels = [tr('Übersicht'), ...names];
    levels.forEach((name, i) => {
      if (i) {
        const sep = d.createElement('span');
        sep.className = 'mm-crumb-sep';
        sep.textContent = '›';
        el.append(sep);
      }
      const last = i === levels.length - 1;
      const b = d.createElement(last ? 'span' : 'button');
      b.className = 'mm-crumb' + (last ? ' is-current' : '');
      if (i === 0) b.append(icon(d, 'mindmap'));
      const label = d.createElement('span');
      label.textContent = name;
      b.append(label);
      if (!last) {
        (b as HTMLButtonElement).type = 'button';
        b.title = i === 0 ? tr('Zurück zur obersten Mindmap') : tr('Zurück zu „{0}“', name);
        b.addEventListener('click', () => {
          void this.leaveSub(levels.length - 1 - i);
          this.focus();
        });
      } else b.setAttribute('aria-current', 'page');
      el.append(b);
    });
  }

  /** Neues Unterthema an einer bestimmten Stelle der Seite (Doppelklick in einer Sub-Mindmap). */
  private addChildAt(parent: MindNode, at: Point): void {
    if (this.editing) this.commitEdit();
    const last = parent.children[parent.children.length - 1];
    const node = createNode('', last ? last.kind : 'list');
    if (last) node.ordered = last.ordered;
    this.mutate(() => {
      parent.collapsed = false;
      parent.children.push(node);
    });
    const b = this.layout?.boxes.get(node.id);
    if (b) {
      node.offset = { x: Math.round(at.x - b.x), y: Math.round(at.y - b.y) };
      this.render();
      this.emit();
    }
    this.select(node.id);
    this.startEdit(node.id, { isNew: true });
  }

  // ───────────────────────── Zeichnen ─────────────────────────

  private theme(): Theme {
    return withPalette(getTheme(this.doc.settings.theme ?? this.options.defaultTheme), this.doc.settings.palette);
  }

  /** Deckkraft der Hintergründe von Themen und Textboxen (0–100). */
  private opacity(): number {
    return this.doc.settings.opacity ?? 100;
  }

  private scheduleRender(): void {
    if (this.renderQueued) return;
    this.renderQueued = true;
    window.requestAnimationFrame(() => {
      this.renderQueued = false;
      this.render();
    });
  }

  render(): void {
    const theme = this.theme();
    const d = this.el.ownerDocument;
    const st = this.el.style;
    st.setProperty('--mm-bg', theme.background);
    st.setProperty('--mm-dots', theme.dots ?? 'transparent');
    st.setProperty('--mm-node-bg', theme.nodeBg);
    st.setProperty('--mm-node-text', theme.nodeText);
    st.setProperty('--mm-root-bg', theme.rootBg);
    st.setProperty('--mm-root-text', theme.rootText);
    st.setProperty('--mm-root-border', theme.rootBorder);
    st.setProperty('--mm-solid-text', theme.solidText);
    st.setProperty('--mm-select', theme.selection);
    st.setProperty('--mm-font', theme.font);
    st.setProperty('--mm-alpha', `${this.opacity()}%`);
    this.el.className = [
      'mm-root',
      `mm-fill-${theme.fill}`,
      `mm-shape-${theme.shape}`,
      theme.dark ? 'mm-dark' : 'mm-light',
      this.opacity() < 100 ? 'mm-translucent' : '',
      this.opacity() < 50 ? 'mm-faint' : '',
      this.showOutline ? 'mm-with-outline' : '',
    ].join(' ');

    const scopeChanged = this.validateScope();
    const focusId = this.focusId();
    this.renderCrumbs();

    // 1. Knoten-Elemente abgleichen (nur die gezeigte Ebene: oben alles, sonst die Sub-Mindmap)
    const seen = new Set<string>();
    walk(this.scopeRoots(), (n, _p, depth) => {
      seen.add(n.id);
      let el = this.nodeEls.get(n.id);
      if (!el) {
        el = div(d, 'mm-node');
        el.dataset.id = n.id;
        this.nodeEls.set(n.id, el);
        this.nodeLayer.append(el);
      }
      const isCore = n.id === focusId;
      el.classList.toggle('mm-is-root', depth === 0);
      el.classList.toggle('mm-is-core', isCore);
      el.classList.toggle('mm-has-sub', n.sub && !isCore);
      el.dataset.depth = String(Math.min(depth, 4));
      el.style.setProperty('--mm-scale', n.size ? String(FONT_SCALE[n.size]) : '1');
      this.applyElementStyle(el, n);
      const exOpen = !!n.explain.length && (this.showExplain || this.openExplain.has(n.id));
      const sig = [
        n.text, n.checked, n.note, n.children.length, n.collapsed, depth === 0, n.explain.join('\u0001'), exOpen,
        n.sub && !isCore ? countDescendants(n) : '', isCore,
      ].join('\u0000');
      if (el.dataset.sig !== sig) {
        el.dataset.sig = sig;
        this.fillNode(el, n, depth);
      }
      return this.closed(n) ? false : undefined;
    });
    for (const [id, el] of this.nodeEls) {
      if (!seen.has(id)) {
        el.remove();
        this.nodeEls.delete(id);
      }
    }
    this.renderTextBoxes(theme);
    this.pruneGroups();
    this.renderGroupLabels();
    this.pruneRelations();
    this.renderRelationLabels();

    // 2. messen, 3. anordnen
    const sizes = new Map<string, { w: number; h: number }>();
    for (const [id, el] of this.nodeEls) sizes.set(id, { w: el.offsetWidth, h: el.offsetHeight });
    this.layout = layoutDoc({ ...this.doc, roots: this.scopeRoots() }, (id) => sizes.get(id) ?? { w: 80, h: 30 }, {
      ...DEFAULT_LAYOUT,
      palette: theme.palette,
      rootColor: theme.rootBorder,
      closed: this.closed,
    });

    // 4. positionieren
    for (const b of this.layout.boxes.values()) {
      const el = this.nodeEls.get(b.id)!;
      el.style.left = `${b.x - b.w / 2}px`;
      el.style.top = `${b.y - b.h / 2}px`;
      el.style.setProperty('--branch', b.color);
      const parent = b.parentId ? this.layout.boxes.get(b.parentId) : null;
      el.classList.toggle('mm-left', !!parent && b.x < parent.x);
    }

    this.syncDocWithLayout();
    this.positionTextBoxes();

    // Textboxen und Umrandungen gehören mit zur Seite (Einpassen, Export)
    const bounds = this.layout.bounds;
    let first = !this.layout.boxes.size;
    const include = (r: Rect) => {
      if (first) Object.assign(bounds, { minX: r.x, minY: r.y, maxX: r.x + r.w, maxY: r.y + r.h });
      else {
        bounds.minX = Math.min(bounds.minX, r.x);
        bounds.minY = Math.min(bounds.minY, r.y);
        bounds.maxX = Math.max(bounds.maxX, r.x + r.w);
        bounds.maxY = Math.max(bounds.maxY, r.y + r.h);
      }
      first = false;
    };
    for (const t of this.doc.texts) {
      const r = this.rectOf(t.id);
      if (r) include(r);
    }
    this.layoutGroups();
    for (const r of this.groupRects.values()) include({ x: r.x, y: r.y - 12, w: r.w, h: r.h + 12 });
    this.layoutRelations();
    for (const id of this.relGeo.keys()) {
      const r = this.relationRect(id);
      if (r) include(r);
    }

    this.drawEdges(theme);
    this.updateStates();
    this.renderOutline();
    setShown(this.hintEl, this.isEmpty());
    // Ebene hat sich ohne Animation geändert (z. B. Rückgängig): neu einpassen
    if (scopeChanged && !this.animating) this.centerView();
    this.applyView();
  }

  /** Querverbindungen zu gelöschten Themen verschwinden. */
  private pruneRelations(): void {
    if (!this.doc.relations.length) return;
    const ids = new Set<string>();
    walk(this.doc.roots, (n) => {
      ids.add(n.id);
    });
    const ok = (r: Relation) => r.from !== r.to && ids.has(r.from) && ids.has(r.to);
    if (!this.doc.relations.every(ok)) this.doc.relations = this.doc.relations.filter(ok);
  }

  /** Beschriftungen der Querverbindungen anlegen und füllen (Position folgt in layoutRelations). */
  private renderRelationLabels(): void {
    const d = this.el.ownerDocument;
    const seen = new Set<string>();
    for (const r of this.doc.relations) {
      seen.add(r.id);
      let el = this.relEls.get(r.id);
      if (!el) {
        el = div(d, 'mm-rel-label');
        el.dataset.rel = r.id;
        this.relEls.set(r.id, el);
        this.relLayer.append(el);
      }
      el.textContent = r.label;
      el.style.setProperty('--group', this.relationColor());
    }
    for (const [id, el] of this.relEls) {
      if (!seen.has(id)) {
        el.remove();
        this.relEls.delete(id);
      }
    }
  }

  /** Sichtbares Thema für eine ID: liegt es in einem eingeklappten Zweig, das nächste sichtbare Oberthema. */
  private visibleBox(id: string): Box | null {
    let ref = findNode(this.doc, id);
    while (ref) {
      const b = this.layout?.boxes.get(ref.node.id);
      if (b) return b;
      ref = ref.parent ? findNode(this.doc, ref.parent.id) : null;
    }
    return null;
  }

  /** Gebogene Pfeile der Querverbindungen berechnen und ihre Beschriftungen setzen. */
  private layoutRelations(): void {
    this.relGeo.clear();
    const rnd = (v: number) => Math.round(v * 10) / 10;
    // bereits gesetzte Beschriftungen: weitere weichen ihnen aus
    const placed: { x: number; y: number; w: number; h: number }[] = [];
    // zwei Verbindungen zwischen denselben Themen biegen sich in verschiedene Richtungen
    for (const r of this.doc.relations) {
      const a = this.visibleBox(r.from);
      const b = this.visibleBox(r.to);
      const el = this.relEls.get(r.id);
      if (!a || !b || a === b) {
        if (el) setShown(el, false);
        continue;
      }
      const ra = { x: a.x - a.w / 2, y: a.y - a.h / 2, w: a.w, h: a.h };
      const rb = { x: b.x - b.w / 2, y: b.y - b.h / 2, w: b.w, h: b.h };
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      // Bogen so wählen, dass er möglichst wenige andere Themen kreuzt
      const ctrl = (k: number) => ({ x: (a.x + b.x) / 2 - (dy / dist) * k, y: (a.y + b.y) / 2 + (dx / dist) * k });
      const crossings = (q: Point) => {
        let hits = 0;
        for (let i = 1; i < 16; i++) {
          const t = i / 16;
          const x = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * q.x + t * t * b.x;
          const y = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * q.y + t * t * b.y;
          for (const nb of this.layout!.boxes.values()) {
            if (nb === a || nb === b) continue;
            if (Math.abs(x - nb.x) < nb.w / 2 + 4 && Math.abs(y - nb.y) < nb.h / 2 + 4) hits++;
          }
        }
        return hits;
      };
      let c = ctrl(Math.min(70, dist * 0.2));
      let fewest = crossings(c);
      for (const f of [-0.2, 0.45, -0.45, 0.75, -0.75]) {
        if (!fewest) break;
        const q = ctrl(Math.sign(f) * Math.min(Math.abs(f) * dist, 70 + Math.abs(f) * 160));
        const n = crossings(q);
        if (n < fewest) {
          fewest = n;
          c = q;
        }
      }
      const p0 = edgePoint(ra, c, 5);
      const p2 = edgePoint(rb, c, 5);
      const mid = { x: 0.25 * p0.x + 0.5 * c.x + 0.25 * p2.x, y: 0.25 * p0.y + 0.5 * c.y + 0.25 * p2.y };
      // Pfeilspitze in Richtung der Kurve am Ende
      const tx = p2.x - c.x;
      const ty = p2.y - c.y;
      const tl = Math.hypot(tx, ty) || 1;
      const ux = tx / tl;
      const uy = ty / tl;
      const base = { x: p2.x - ux * 9, y: p2.y - uy * 9 };
      const head =
        `M${rnd(p2.x)},${rnd(p2.y)} L${rnd(base.x - uy * 4.5)},${rnd(base.y + ux * 4.5)} ` +
        `L${rnd(base.x + uy * 4.5)},${rnd(base.y - ux * 4.5)} Z`;
      const d = `M${rnd(p0.x)},${rnd(p0.y)} Q${rnd(c.x)},${rnd(c.y)} ${rnd(base.x)},${rnd(base.y)}`;
      const faded = a.id !== r.from || b.id !== r.to;
      this.relGeo.set(r.id, { d, head, mid, faded });
      if (!el) continue;
      setShown(el, !!r.label);
      setVisible(el, true);
      el.classList.toggle('is-faded', faded);
      if (r.label) {
        // Beschriftung entlang der Kurve verschieben, bis sie kein Thema verdeckt
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const at = (t: number) => ({
          x: (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * c.x + t * t * base.x,
          y: (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * c.y + t * t * base.y,
        });
        // überdeckte Fläche (0 = frei); bei Gleichstand gewinnt die Stelle näher an der Mitte
        const covered = (p: Point) => {
          let sum = 0;
          for (const nb of [...this.layout!.boxes.values(), ...placed]) {
            const ox = (w + nb.w) / 2 + 2 - Math.abs(p.x - nb.x);
            const oy = (h + nb.h) / 2 + 2 - Math.abs(p.y - nb.y);
            if (ox > 0 && oy > 0) sum += Math.min(ox, w) * Math.min(oy, h);
          }
          return sum;
        };
        let spot = mid;
        let best = Infinity;
        for (const t of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82]) {
          const q = at(t);
          const c2 = covered(q);
          if (c2 < best) {
            best = c2;
            spot = q;
          }
          if (!c2) break;
        }
        el.style.left = `${spot.x - w / 2}px`;
        el.style.top = `${spot.y - h / 2}px`;
        this.relGeo.get(r.id)!.mid = spot;
        placed.push({ x: spot.x, y: spot.y, w, h });
      }
    }
  }

  private renderTextBoxes(theme: Theme): void {
    const seen = new Set<string>();
    for (const t of this.doc.texts) {
      seen.add(t.id);
      let el = this.textEls.get(t.id);
      if (!el) {
        el = div(this.el.ownerDocument, 'mm-textbox');
        el.dataset.id = t.id;
        this.textEls.set(t.id, el);
        this.textLayer.append(el);
      }
      for (const st of ['sticky', 'outline', 'plain'] as const) el.classList.toggle(`mm-textbox-${st}`, t.style === st);
      el.style.width = `${t.w}px`;
      el.style.textAlign = t.align;
      el.classList.toggle('mm-anchored', !!t.anchor);
      this.applyElementStyle(el, t);
      el.style.setProperty('--note', t.color ?? theme.noteColor);
      el.style.setProperty('--branch', t.color ?? theme.noteColor);
      el.style.setProperty('--mm-scale', t.size ? String(FONT_SCALE[t.size]) : '1');
      if (el.dataset.sig !== t.text) {
        el.dataset.sig = t.text;
        this.fillTextBox(el, t);
      }
    }
    for (const [id, el] of this.textEls) {
      if (!seen.has(id)) {
        el.remove();
        this.textEls.delete(id);
      }
    }
  }

  /** Eigene Hintergrundfarbe und Deckkraft eines Themas oder einer Textbox am Element setzen. */
  private applyElementStyle(el: HTMLElement, t: MindNode | TextBox): void {
    const st = el.style;
    if (t.fill) st.setProperty('--mm-fill', t.fill);
    else st.removeProperty('--mm-fill');
    if (t.alpha !== null) st.setProperty('--mm-alpha', `${t.alpha}%`);
    else st.removeProperty('--mm-alpha');
    el.classList.toggle('mm-has-fill', !!t.fill);
    el.classList.toggle('mm-el-faint', t.alpha !== null && t.alpha < 50);
    el.classList.toggle('mm-el-solid', t.alpha !== null && t.alpha >= 50);
    el.classList.toggle('mm-el-translucent', t.alpha !== null && t.alpha < 100);
    // auf eigener, kräftiger Fläche automatisch lesbare Schrift
    const auto = t.fill && (t.alpha ?? this.opacity()) >= 55 ? readableOn(t.fill) : null;
    st.color = t.textColor ?? auto ?? '';
  }

  /** Nach dem Anordnen: Textboxen, deren Thema gelöscht wurde, bleiben an ihrer Stelle stehen (frei). */
  private syncDocWithLayout(): void {
    const ids = new Set<string>();
    walk(this.doc.roots, (n) => {
      ids.add(n.id);
    });
    for (const t of this.doc.texts) {
      if (!t.anchor || ids.has(t.anchor)) continue;
      const a = this.anchorCache.get(t.anchor) ?? { x: 0, y: 0 };
      t.x = Math.round(t.x + a.x);
      t.y = Math.round(t.y + a.y);
      t.anchor = null;
      t.scope = this.focusId();
    }
    for (const b of this.layout!.boxes.values()) this.anchorCache.set(b.id, { x: b.x, y: b.y });
  }

  /** Umrandungen verlieren gelöschte Elemente; leere Umrandungen verschwinden. */
  private pruneGroups(): void {
    if (!this.doc.groups.length) return;
    const ids = new Set<string>(this.doc.texts.map((t) => t.id));
    walk(this.doc.roots, (n) => {
      ids.add(n.id);
    });
    for (const g of this.doc.groups) {
      if (g.members.some((id) => !ids.has(id))) g.members = g.members.filter((id) => ids.has(id));
    }
    if (this.doc.groups.some((g) => !g.members.length)) this.doc.groups = this.doc.groups.filter((g) => g.members.length);
  }

  /** Textboxen auf die Seite setzen; angeheftete an eingeklappten Zweigen ausblenden. */
  private positionTextBoxes(): void {
    for (const t of this.doc.texts) {
      const el = this.textEls.get(t.id);
      if (!el) continue;
      const abs = this.boxAbs(t);
      setShown(el, !!abs);
      if (!abs) continue;
      el.style.left = `${abs.x}px`;
      el.style.top = `${abs.y}px`;
    }
  }

  /** Titel-Schildchen der Umrandungen anlegen und füllen (Position folgt in layoutGroups). */
  private renderGroupLabels(): void {
    const d = this.el.ownerDocument;
    const seen = new Set<string>();
    for (const g of this.doc.groups) {
      seen.add(g.id);
      let el = this.groupEls.get(g.id);
      if (!el) {
        el = div(d, 'mm-group-label');
        el.dataset.id = g.id;
        this.groupEls.set(g.id, el);
        this.groupLayer.append(el);
      }
      el.textContent = g.title || tr('Gruppe');
      el.title = tr('Umrandung „{0}“ · im Markdown #{1}', g.title, tagFromTitle(g.title));
      el.style.setProperty('--group', this.groupColor(g));
    }
    for (const [id, el] of this.groupEls) {
      if (!seen.has(id)) {
        el.remove();
        this.groupEls.delete(id);
      }
    }
  }

  /** Rechtecke der Umrandungen aus den sichtbaren Elementen; verschachtelte bekommen mehr Abstand. */
  private layoutGroups(): void {
    this.groupRects.clear();
    const visible = new Map<string, Set<string>>();
    const union = new Map<string, Rect>();
    for (const g of this.doc.groups) {
      const ids = new Set<string>();
      let r: Rect | null = null;
      const add = (id: string) => {
        const m = this.rectOf(id);
        if (!m) return false;
        r = r
          ? rectFrom({ x: Math.min(r.x, m.x), y: Math.min(r.y, m.y) }, { x: Math.max(r.x + r.w, m.x + m.w), y: Math.max(r.y + r.h, m.y + m.h) })
          : { ...m };
        return true;
      };
      for (const id of g.members) {
        if (!add(id)) continue;
        ids.add(id);
        // ein Thema bringt seine (sichtbaren) Unterthemen mit in die Umrandung
        const node = findNode(this.doc, id)?.node;
        if (node && !this.closed(node)) {
          walk(node.children, (c) => {
            add(c.id);
            return this.closed(c) ? false : undefined;
          });
        }
      }
      if (r) {
        visible.set(g.id, ids);
        union.set(g.id, r);
      }
    }
    for (const g of this.doc.groups) {
      const el = this.groupEls.get(g.id);
      const r = union.get(g.id);
      const ids = visible.get(g.id);
      if (!el) continue;
      if (!r || !ids) {
        setShown(el, false);
        continue;
      }
      // Umrandungen, die ganz in dieser liegen, zählen für den Abstand
      let inner = 0;
      for (const [other, set] of visible) {
        if (other !== g.id && set.size < ids.size && [...set].every((id) => ids.has(id))) inner++;
      }
      const pad = 16 + Math.min(inner, 4) * 12;
      const rect = { x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2 };
      this.groupRects.set(g.id, rect);
      setShown(el, true);
      el.style.left = `${rect.x + 14}px`;
      el.style.top = `${rect.y - el.offsetHeight / 2}px`;
    }
  }

  /** Mehrzeiliger Freitext: Zeilen, Aufzählungen (- …), Zwischenüberschriften (# …). */
  private fillTextBox(el: HTMLElement, t: TextBox): void {
    const d = el.ownerDocument;
    el.textContent = '';
    const content = div(d, 'mm-text mm-tx-content');
    if (!t.text.trim()) {
      content.classList.add('mm-empty');
      content.textContent = 'Bemerkung …';
    } else {
      const ctx = { resolveImage: (link: string) => this.host.resolveImage?.(link) ?? null, onImageLoad: () => this.scheduleRender() };
      for (const raw of t.text.split('\n')) {
        const row = div(d, 'mm-tx-line');
        const li = /^([ \t]*)[-*+][ \t]+(.*)$/.exec(raw);
        const h = /^#{1,6}[ \t]+(.*)$/.exec(raw);
        let line = raw;
        if (!raw.trim()) row.classList.add('mm-tx-gap');
        else if (li) {
          row.classList.add('mm-tx-li');
          const level = Math.min(Math.floor(li[1].replace(/\t/g, '    ').length / 2), 6);
          row.style.marginLeft = `${level * 1.1}em`;
          line = li[2];
          const box = /^\[([ xX])\][ \t]+(.*)$/.exec(line);
          if (box) {
            row.classList.add('mm-tx-task');
            if (box[1] !== ' ') row.classList.add('is-done');
            line = box[2];
          }
        } else if (h) {
          row.classList.add('mm-tx-h');
          line = h[1];
        }
        row.dataset.raw = line;
        renderInline(line, row, ctx);
        content.append(row);
      }
    }
    const handle = div(d, 'mm-textbox-resize');
    handle.title = tr('Breite ändern');
    el.append(content, handle);
  }

  private fillNode(el: HTMLElement, n: MindNode, depth: number): void {
    const d = el.ownerDocument;
    el.textContent = '';
    if (n.checked !== null) {
      const c = d.createElement('span');
      c.className = 'mm-check' + (n.checked ? ' is-checked' : '');
      c.title = n.checked ? tr('Erledigt') : tr('Offen');
      el.append(c);
      el.classList.toggle('mm-done', n.checked);
    } else {
      el.classList.remove('mm-done');
    }
    const t = d.createElement('span');
    t.className = 'mm-text';
    if (n.text) renderInline(n.text, t, { resolveImage: (link: string) => this.host.resolveImage?.(link) ?? null, onImageLoad: () => this.scheduleRender() });
    else {
      t.classList.add('mm-empty');
      t.textContent = depth === 0 ? tr('Zentrales Thema') : tr('Thema');
    }
    el.append(t);
    const exOpen = !!n.explain.length && (this.showExplain || this.openExplain.has(n.id));
    el.classList.toggle('mm-has-explain', !!n.explain.length);
    el.classList.toggle('mm-ex-open', exOpen);
    if (n.explain.length) {
      const ind = d.createElement('span');
      ind.className = 'mm-ex-ind';
      ind.title = exOpen ? tr('Erklärung zuklappen') : tr('Erklärung zeigen ({0} {1})', n.explain.length, n.explain.length === 1 ? tr('Punkt') : tr('Punkte'));
      ind.append(icon(d, 'explain'));
      el.append(ind);
    }
    if (n.note) {
      const ni = d.createElement('span');
      ni.className = 'mm-note-ind';
      ni.title = n.note;
      ni.textContent = '¶';
      el.append(ni);
    }
    if (exOpen) {
      const box = div(d, 'mm-explain');
      const ctx = { resolveImage: (link: string) => this.host.resolveImage?.(link) ?? null, onImageLoad: () => this.scheduleRender() };
      for (const p of n.explain) {
        const li = div(d, 'mm-ex-li');
        renderInline(p, li, ctx);
        box.append(li);
      }
      el.append(box);
    }
    if (n.sub && n.id !== this.focusId()) {
      // Markierung: darunter liegt eine Sub-Mindmap; Klick zoomt hinein
      const sb = d.createElement('span');
      sb.className = 'mm-sub-btn';
      const count = countDescendants(n);
      sb.title = tr('Sub-Mindmap öffnen ({0})', count === 1 ? tr('1 Thema') : tr('{0} Themen', count));
      sb.append(icon(d, 'submap'));
      if (count) {
        const c = d.createElement('b');
        c.textContent = String(count);
        sb.append(c);
      }
      el.append(sb);
    } else if (n.id === this.focusId()) {
      const back = d.createElement('span');
      back.className = 'mm-back-btn';
      back.title = tr('Zurück zur übergeordneten Mindmap (Esc)');
      back.append(icon(d, 'back'));
      const label = d.createElement('span');
      label.textContent = tr('Zurück');
      back.append(label);
      el.append(back);
    } else if (n.children.length && depth > 0) {
      const tg = d.createElement('span');
      tg.className = 'mm-toggle' + (n.collapsed ? ' is-collapsed' : '');
      tg.title = n.collapsed ? tr('Ausklappen') : tr('Einklappen');
      tg.textContent = n.collapsed ? String(countDescendants(n)) : '−';
      el.append(tg);
    } else if (n.children.length && n.collapsed) {
      const tg = d.createElement('span');
      tg.className = 'mm-toggle is-collapsed mm-toggle-root';
      tg.textContent = String(countDescendants(n));
      el.append(tg);
    }
  }

  private drawEdges(theme: Theme): void {
    const svg = this.svg;
    svg.textContent = '';
    const layout = this.layout!;
    const mk = (tag: string, attrs: Record<string, string | number>) => {
      const e = svg.ownerDocument.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
      svg.append(e);
      return e;
    };

    // Umrandungen ganz hinten
    for (const g of this.doc.groups) {
      const r = this.groupRects.get(g.id);
      if (!r) continue;
      const color = this.groupColor(g);
      const e = mk('rect', {
        x: r.x, y: r.y, width: r.w, height: r.h, rx: 18,
        fill: g.fill ?? color, 'fill-opacity': this.alphaOf(g) / 100,
        stroke: color, 'stroke-opacity': 0.85, 'stroke-width': 1.6, 'stroke-dasharray': '7 5',
      });
      e.setAttribute('class', 'mm-group-border');
      e.dataset.group = g.id;
    }

    if (this.doc.settings.branchBorders) {
      const groups = new Map<string, { minX: number; minY: number; maxX: number; maxY: number; color: string }>();
      for (const b of layout.boxes.values()) {
        if (!b.branchId) continue;
        const g = groups.get(b.branchId) ?? { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity, color: '' };
        if (b.id === b.branchId) g.color = b.color;
        g.minX = Math.min(g.minX, b.x - b.w / 2);
        g.maxX = Math.max(g.maxX, b.x + b.w / 2);
        g.minY = Math.min(g.minY, b.y - b.h / 2);
        g.maxY = Math.max(g.maxY, b.y + b.h / 2);
        groups.set(b.branchId, g);
      }
      for (const [id, g] of groups) {
        const p = 10;
        const r = mk('rect', {
          x: g.minX - p, y: g.minY - p, width: g.maxX - g.minX + 2 * p, height: g.maxY - g.minY + 2 * p, rx: 14,
          fill: g.color, 'fill-opacity': 0.07, stroke: g.color, 'stroke-opacity': 0.55, 'stroke-width': 1.5,
        });
        r.setAttribute('class', 'mm-branch-border');
        r.dataset.branch = id;
      }
    }

    // angeheftete Textboxen: zarte gepunktete Linie zum Thema
    for (const t of this.doc.texts) {
      if (!t.anchor) continue;
      const nb = layout.boxes.get(t.anchor);
      const tr = this.rectOf(t.id);
      if (!nb || !tr) continue;
      const nr = { x: nb.x - nb.w / 2, y: nb.y - nb.h / 2, w: nb.w, h: nb.h };
      const overlap = nr.x < tr.x + tr.w && nr.x + nr.w > tr.x && nr.y < tr.y + tr.h && nr.y + nr.h > tr.y;
      if (overlap) continue;
      const a = edgePoint(nr, { x: tr.x + tr.w / 2, y: tr.y + tr.h / 2 }, 4);
      const b = edgePoint(tr, { x: nb.x, y: nb.y }, 3);
      const r = (v: number) => Math.round(v * 10) / 10;
      const line = mk('path', {
        d: `M${r(a.x)},${r(a.y)} L${r(b.x)},${r(b.y)}`, fill: 'none', stroke: nb.color,
        'stroke-opacity': 0.55, 'stroke-width': 1.4, 'stroke-dasharray': '0.1 4.2', 'stroke-linecap': 'round',
      });
      line.setAttribute('class', 'mm-anchor-line');
      const dot = mk('circle', { cx: r(a.x), cy: r(a.y), r: 2.6, fill: nb.color, 'fill-opacity': 0.75 });
      dot.setAttribute('class', 'mm-anchor-line');
      for (const e of [line, dot] as SVGElement[]) {
        e.dataset.child = t.anchor;
        e.dataset.box = t.id;
      }
    }

    for (const id of layout.order) {
      const b = layout.boxes.get(id)!;
      if (!b.parentId) continue;
      const p = layout.boxes.get(b.parentId)!;
      const parentAlpha = p.depth === 0 ? (findNode(this.doc, p.id)?.node.alpha ?? this.opacity()) : this.opacity();
      const g = edgePath(p, b, theme.line, theme.lineWidth, theme.shape === 'underline', parentAlpha < 100);
      const path = mk('path', g.filled
        ? { d: g.d, fill: b.color }
        : { d: g.d, fill: 'none', stroke: b.color, 'stroke-width': g.width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      path.setAttribute('class', 'mm-edge');
      path.dataset.child = id;
    }

    // Querverbindungen über den Linien des Baums
    const relColor = this.relationColor();
    for (const r of this.doc.relations) {
      const g = this.relGeo.get(r.id);
      if (!g) continue;
      const op = g.faded ? 0.4 : 0.9;
      const line = mk('path', { d: g.d, fill: 'none', stroke: relColor, 'stroke-opacity': op, 'stroke-width': 1.7, 'stroke-linecap': 'round' });
      const head = mk('path', { d: g.head, fill: relColor, 'fill-opacity': op, stroke: relColor, 'stroke-opacity': op, 'stroke-width': 1, 'stroke-linejoin': 'round' });
      const hit = mk('path', { d: g.d, fill: 'none', stroke: 'transparent', 'stroke-width': 12 });
      line.setAttribute('class', 'mm-rel');
      head.setAttribute('class', 'mm-rel mm-rel-head');
      hit.setAttribute('class', 'mm-rel-hit');
      for (const e of [line, head, hit] as SVGElement[]) {
        e.dataset.rel = r.id;
        e.dataset.from = r.from;
        e.dataset.to = r.to;
      }
    }
  }

  /** Auswahl, Autofokus und Checkbox-Zustände ohne neues Layout aktualisieren. */
  private updateStates(): void {
    let focus: Set<string> | null = null;
    if (this.autofocus && this.selected) {
      const ref = findNode(this.doc, this.selected);
      if (ref) {
        focus = new Set();
        walk([ref.node], (n) => {
          focus!.add(n.id);
        });
        let b = this.layout?.boxes.get(ref.node.id);
        while (b) {
          focus.add(b.id);
          b = b.parentId ? this.layout!.boxes.get(b.parentId) : undefined;
        }
      }
    }
    // Auswahl und zuletzt gewähltes Element zusammenhalten
    if (this.selected && !this.selection.has(this.selected)) this.selection = new Set([this.selected]);
    if (!this.selected) this.selection.clear();
    const sel = this.selection;
    const multi = sel.size > 1;
    for (const [id, el] of this.nodeEls) {
      el.classList.toggle('is-selected', sel.has(id));
      el.classList.toggle('is-multi', multi && sel.has(id));
      el.classList.toggle('mm-dimmed', !!focus && !focus.has(id));
    }
    for (const [id, el] of this.textEls) {
      const anchor = this.textBox(id)?.anchor;
      el.classList.toggle('is-selected', sel.has(id));
      el.classList.toggle('is-multi', multi && sel.has(id));
      el.classList.toggle('mm-dimmed', !!focus && !(anchor && focus.has(anchor)));
    }
    for (const [id, el] of this.groupEls) {
      const g = this.group(id);
      el.classList.toggle('is-selected', sel.has(id));
      el.classList.toggle('mm-dimmed', !!focus && !g?.members.some((m) => focus.has(m)));
    }
    this.svg.querySelectorAll<SVGElement>('.mm-group-border').forEach((p) => {
      const g = this.group(p.dataset.group!);
      p.classList.toggle('is-selected', sel.has(p.dataset.group!));
      p.classList.toggle('mm-dimmed', !!focus && !g?.members.some((m) => focus.has(m)));
    });
    this.svg.querySelectorAll<SVGElement>('.mm-anchor-line').forEach((p) => {
      p.classList.toggle('is-selected', sel.has(p.dataset.box!) || sel.has(p.dataset.child!));
      p.classList.toggle('mm-dimmed', !!focus && !focus.has(p.dataset.child!));
    });
    this.svg.querySelectorAll<SVGElement>('.mm-edge').forEach((p) => {
      p.classList.toggle('mm-dimmed', !!focus && !focus.has(p.dataset.child!));
    });
    this.svg.querySelectorAll<SVGElement>('.mm-rel').forEach((p) => {
      p.classList.toggle('is-selected', sel.has(p.dataset.rel!));
      p.classList.toggle('mm-dimmed', !!focus && !focus.has(p.dataset.from!) && !focus.has(p.dataset.to!));
    });
    for (const [id, el] of this.relEls) {
      const r = this.relation(id);
      el.classList.toggle('is-selected', sel.has(id));
      el.classList.toggle('mm-dimmed', !!focus && !!r && !focus.has(r.from) && !focus.has(r.to));
    }
    this.svg.querySelectorAll<SVGElement>('.mm-branch-border').forEach((p) => {
      p.classList.toggle('mm-dimmed', !!focus && !focus.has(p.dataset.branch!));
    });
    this.outlineEl.querySelectorAll<HTMLElement>('.mm-outline-row').forEach((r) => {
      r.classList.toggle('is-selected', sel.has(r.dataset.id!));
    });
    this.syncToolbar();
    this.syncElementBar();
  }

  private renderOutline(): void {
    const o = this.outlineEl;
    o.textContent = '';
    if (!this.showOutline) return;
    const d = o.ownerDocument;
    const head = div(d, 'mm-outline-head');
    head.textContent = tr('Gliederung');
    o.append(head);
    walk(this.doc.roots, (n, _p, depth) => {
      const row = div(d, 'mm-outline-row');
      row.dataset.id = n.id;
      row.style.paddingLeft = `${8 + depth * 16}px`;
      const tw = d.createElement('span');
      tw.className = 'mm-outline-twisty';
      tw.textContent = n.children.length ? (n.collapsed ? '▸' : '▾') : '';
      tw.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleCollapse(n.id);
      });
      row.append(tw);
      if (n.checked !== null) {
        const c = d.createElement('span');
        c.className = 'mm-outline-check';
        c.textContent = n.checked ? '☑' : '☐';
        row.append(c);
      }
      const t = d.createElement('span');
      t.className = 'mm-outline-text';
      t.textContent = plainText(n.text) || (depth === 0 ? tr('Zentrales Thema') : tr('Thema'));
      if (n.checked) t.classList.add('is-done');
      row.append(t);
      if (n.sub) {
        const sm = icon(d, 'submap');
        sm.classList.add('mm-outline-sub');
        row.append(sm);
        row.title = tr('Kern einer Sub-Mindmap');
      }
      row.style.setProperty('--branch', this.layout?.boxes.get(n.id)?.color ?? 'currentColor');
      row.classList.toggle('is-root', depth === 0);
      // Themen anderer Ebenen (Sub-Mindmaps) blass; Klick wechselt dorthin
      row.classList.toggle('is-elsewhere', !this.layout?.boxes.has(n.id));
      row.addEventListener('click', () => {
        void this.reveal(n.id);
        this.focus();
      });
      row.addEventListener('dblclick', () => {
        if (this.layout?.boxes.has(n.id)) this.startEdit(n.id);
      });
      o.append(row);
      for (const p of n.explain) {
        const ex = div(d, 'mm-outline-explain');
        ex.style.paddingLeft = `${30 + depth * 16}px`;
        ex.textContent = plainText(p);
        o.append(ex);
      }
      return n.collapsed ? false : undefined;
    });
    if (this.doc.texts.length) {
      const th = div(d, 'mm-outline-head');
      th.textContent = tr('Textboxen');
      o.append(th);
      for (const t of this.doc.texts) {
        const row = div(d, 'mm-outline-row mm-outline-textbox');
        row.dataset.id = t.id;
        row.style.setProperty('--branch', t.color ?? this.theme().noteColor);
        const mark = d.createElement('span');
        mark.className = 'mm-outline-note';
        const label = d.createElement('span');
        label.className = 'mm-outline-text';
        const first = t.text.split('\n').find((l) => l.trim()) ?? '';
        label.textContent = plainText(first.replace(/^\s*(?:[-*+]\s+(?:\[[ xX]\]\s+)?|#{1,6}\s+)/, '')) || tr('Bemerkung');
        row.append(mark, label);
        if (t.anchor) {
          const at = d.createElement('span');
          at.className = 'mm-outline-anchor';
          at.textContent = `→ ${plainText(findNode(this.doc, t.anchor)?.node.text ?? '') || 'Thema'}`;
          row.append(at);
        }
        row.addEventListener('click', () => {
          void this.reveal(t.id);
          this.focus();
        });
        row.addEventListener('dblclick', () => this.startEdit(t.id));
        o.append(row);
      }
    }
    if (this.doc.relations.length) {
      const rh = div(d, 'mm-outline-head');
      rh.textContent = tr('Querverbindungen');
      o.append(rh);
      const name = (id: string) => plainText(findNode(this.doc, id)?.node.text ?? '') || tr('Thema');
      for (const r of this.doc.relations) {
        const row = div(d, 'mm-outline-row mm-outline-rel');
        row.dataset.id = r.id;
        row.style.setProperty('--branch', this.relationColor());
        const label = d.createElement('span');
        label.className = 'mm-outline-text';
        label.textContent = name(r.from);
        const to = d.createElement('span');
        to.className = 'mm-outline-anchor';
        to.textContent = `→ ${r.label ? `${r.label}: ` : ''}${name(r.to)}`;
        row.append(label, to);
        row.addEventListener('click', () => {
          this.select(r.id);
          this.focus();
        });
        row.addEventListener('dblclick', () => this.editRelationLabel(r.id));
        o.append(row);
      }
    }
    if (this.doc.groups.length) {
      const gh = div(d, 'mm-outline-head');
      gh.textContent = tr('Umrandungen');
      o.append(gh);
      for (const g of this.doc.groups) {
        const row = div(d, 'mm-outline-row mm-outline-group');
        row.dataset.id = g.id;
        row.style.setProperty('--branch', this.groupColor(g));
        const mark = d.createElement('span');
        mark.className = 'mm-outline-groupmark';
        const label = d.createElement('span');
        label.className = 'mm-outline-text';
        label.textContent = g.title;
        const tag = d.createElement('span');
        tag.className = 'mm-outline-anchor';
        tag.textContent = `#${tagFromTitle(g.title)} · ${g.members.length}`;
        row.append(mark, label, tag);
        row.addEventListener('click', () => {
          this.select(g.id);
          this.focus();
        });
        row.addEventListener('dblclick', () => this.editGroupTitle(g.id));
        o.append(row);
      }
    }
    this.updateStates();
  }

  // ───────────────────────── Export ─────────────────────────

  /** Eigenständige SVG-Datei (ohne HTML), damit sie überall und als PNG funktioniert. */
  buildSvg(): { svg: string; width: number; height: number } {
    this.render();
    const layout = this.layout!;
    const pad = 40;
    const { minX, minY, maxX, maxY } = layout.bounds;
    const width = Math.ceil(maxX - minX + pad * 2);
    const height = Math.ceil(maxY - minY + pad * 2);
    const bg = getComputedStyle(this.viewport).backgroundColor;
    const canvas = this.el.ownerDocument.createElement('canvas').getContext('2d')!;
    const out: string[] = [];
    out.push(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${minX - pad} ${minY - pad} ${width} ${height}">`,
      `<rect x="${minX - pad}" y="${minY - pad}" width="${width}" height="${height}" fill="${bg}"/>`,
    );
    // Export zeigt immer die ganze Mindmap, unabhängig vom Autofokus
    this.svg.querySelectorAll('rect, path:not(.mm-rel-hit):not(.mm-rel-rubber), circle').forEach((e) => {
      if ((e as SVGElement).style.display === 'none') return;
      out.push(e.outerHTML.replace(/ (class|data-[a-z]+|style)="[^"]*"/g, ''));
    });
    for (const t of this.doc.texts) out.push(...this.textBoxSvg(t, canvas));
    for (const g of this.doc.groups) out.push(...this.groupLabelSvg(g));
    for (const r of this.doc.relations) out.push(...this.relationLabelSvg(r));
    for (const id of layout.order) {
      const b = layout.boxes.get(id)!;
      const el = this.nodeEls.get(id)!;
      const node = findNode(this.doc, id)!.node;
      const cs = getComputedStyle(el);
      const x = b.x - b.w / 2;
      const y = b.y - b.h / 2;
      const bw = parseFloat(cs.borderTopWidth) || 0;
      const bbw = parseFloat(cs.borderBottomWidth) || 0;
      const radius = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, b.h / 2);
      if (bw > 0 || !isTransparent(cs.backgroundColor)) {
        out.push(
          `<rect x="${x + bw / 2}" y="${y + bw / 2}" width="${b.w - bw}" height="${b.h - bw}" rx="${radius}" ` +
            `fill="${svgColor(cs.backgroundColor)}" stroke="${bw ? svgColor(cs.borderTopColor) : 'none'}" stroke-width="${bw}"/>`,
        );
      }
      if (!bw && bbw) {
        out.push(`<line x1="${x}" y1="${y + b.h - bbw / 2}" x2="${x + b.w}" y2="${y + b.h - bbw / 2}" stroke="${cs.borderBottomColor}" stroke-width="${bbw}"/>`);
      }
      const textEl = el.querySelector('.mm-text') as HTMLElement;
      const ts = getComputedStyle(textEl);
      const box = node.checked === null ? '' : node.checked ? '☑ ' : '☐ ';
      const runs = inlineRuns(textEl, node.checked === true);
      if (box) runs.unshift({ ...runs[0], text: box, bg: null, strike: false });
      const padL = parseFloat(cs.paddingLeft);
      const padR = parseFloat(cs.paddingRight);
      const lines = wrapRuns(canvas, runs, b.w - padL - padR + 2);
      const lh = parseFloat(ts.lineHeight) || parseFloat(ts.fontSize) * 1.35;
      const exEl = el.querySelector<HTMLElement>('.mm-explain');
      if (!exEl) {
        const top = b.y - (lines.length * lh) / 2;
        out.push(...svgLines(lines, { left: x + padL, right: x + b.w - padR, top, lh, align: 'center' }));
        continue;
      }
      // aufgeklappte Erklärung: Titel oben, darunter Trennlinie und Stichpunkte
      const elTop = el.getBoundingClientRect().top;
      const scale = this.view.scale;
      out.push(...svgLines(lines, { left: x + padL, right: x + b.w - padR, top: y + bw + parseFloat(cs.paddingTop), lh, align: 'center' }));
      const sepY = y + (exEl.getBoundingClientRect().top - elTop) / scale;
      out.push(`<line x1="${x + padL}" y1="${sepY}" x2="${x + b.w - padR}" y2="${sepY}" stroke="${svgColor(cs.color)}" stroke-opacity=".25" stroke-width="1"/>`);
      exEl.querySelectorAll<HTMLElement>('.mm-ex-li').forEach((row) => {
        const rs = getComputedStyle(row);
        const rr = inlineRuns(row, false);
        if (!rr.length) return;
        rr.unshift({ ...rr[0], text: '• ', bg: null, strike: false });
        const rowLines = wrapRuns(canvas, rr, b.w - padL - padR + 2);
        const rlh = parseFloat(rs.lineHeight) || parseFloat(rs.fontSize) * 1.35;
        const top = y + (row.getBoundingClientRect().top - elTop) / scale;
        out.push(...svgLines(rowLines, { left: x + padL, right: x + b.w - padR, top, lh: rlh, align: 'left' }));
      });
    }
    out.push('</svg>');
    return { svg: out.join('\n'), width, height };
  }

  /** Titel-Schildchen einer Umrandung als SVG. */
  private groupLabelSvg(g: Group): string[] {
    const el = this.groupEls.get(g.id);
    if (!el || el.style.display === 'none' || !this.groupRects.has(g.id)) return [];
    const cs = getComputedStyle(el);
    const x = parseFloat(el.style.left);
    const y = parseFloat(el.style.top);
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const bw = parseFloat(cs.borderTopWidth) || 0;
    return [
      `<rect x="${x + bw / 2}" y="${y + bw / 2}" width="${w - bw}" height="${h - bw}" rx="${h / 2}" ` +
        `fill="${svgColor(cs.backgroundColor)}" stroke="${svgColor(cs.borderTopColor)}" stroke-width="${bw}"/>`,
      `<text x="${x + w / 2}" y="${y + h / 2}" text-anchor="middle" dominant-baseline="central" font-family="${esc(cs.fontFamily)}" ` +
        `font-size="${cs.fontSize}" font-weight="${cs.fontWeight}" fill="${svgColor(cs.color)}">${esc(g.title)}</text>`,
    ];
  }

  /** Beschriftung einer Querverbindung als SVG. */
  private relationLabelSvg(r: Relation): string[] {
    const el = this.relEls.get(r.id);
    if (!el || !r.label || el.style.display === 'none' || !this.relGeo.has(r.id)) return [];
    const cs = getComputedStyle(el);
    const x = parseFloat(el.style.left);
    const y = parseFloat(el.style.top);
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const bw = parseFloat(cs.borderTopWidth) || 0;
    return [
      `<rect x="${x + bw / 2}" y="${y + bw / 2}" width="${w - bw}" height="${h - bw}" rx="${h / 2}" ` +
        `fill="${svgColor(cs.backgroundColor)}" stroke="${svgColor(cs.borderTopColor)}" stroke-width="${bw}"/>`,
      `<text x="${x + w / 2}" y="${y + h / 2}" text-anchor="middle" dominant-baseline="central" font-family="${esc(cs.fontFamily)}" ` +
        `font-size="${cs.fontSize}" font-style="${cs.fontStyle}" font-weight="${cs.fontWeight}" fill="${svgColor(cs.color)}">${esc(r.label)}</text>`,
    ];
  }

  /** Eine Textbox als SVG-Elemente (Fläche, Rahmen, umbrochene Zeilen). */
  private textBoxSvg(t: TextBox, canvas: CanvasRenderingContext2D): string[] {
    const el = this.textEls.get(t.id);
    const abs = this.boxAbs(t);
    if (!el || !abs || el.style.display === 'none') return [];
    t = { ...t, x: abs.x, y: abs.y };
    const out: string[] = [];
    const cs = getComputedStyle(el);
    const h = el.offsetHeight;
    const bw = parseFloat(cs.borderTopWidth) || 0;
    const visibleBorder = bw > 0 && cs.borderTopStyle !== 'dashed';
    if (visibleBorder || !isTransparent(cs.backgroundColor)) {
      out.push(
        `<rect x="${t.x + bw / 2}" y="${t.y + bw / 2}" width="${t.w - bw}" height="${h - bw}" rx="${parseFloat(cs.borderTopLeftRadius) || 0}" ` +
          `fill="${svgColor(cs.backgroundColor)}" stroke="${visibleBorder ? svgColor(cs.borderTopColor) : 'none'}" stroke-width="${visibleBorder ? bw : 0}"/>`,
      );
    }
    const padL = parseFloat(cs.paddingLeft) + bw;
    const padR = parseFloat(cs.paddingRight) + bw;
    const contentTop = el.getBoundingClientRect().top;
    const scale = this.view.scale;
    el.querySelectorAll<HTMLElement>('.mm-tx-line').forEach((row) => {
      if (row.classList.contains('mm-tx-gap')) return;
      const rs = getComputedStyle(row);
      const indent = parseFloat(rs.marginLeft) || 0;
      const bullet = row.classList.contains('mm-tx-task')
        ? row.classList.contains('is-done') ? '☑ ' : '☐ '
        : row.classList.contains('mm-tx-li') ? '• ' : '';
      const runs = inlineRuns(row, row.classList.contains('is-done'));
      if (!runs.length) return;
      if (bullet) runs.unshift({ ...runs[0], text: bullet, bg: null, strike: false, color: rs.color });
      const lines = wrapRuns(canvas, runs, t.w - padL - padR - indent + 2);
      const lh = parseFloat(rs.lineHeight) || parseFloat(rs.fontSize) * 1.45;
      // Zeilenanfang wie auf dem Bildschirm (unabhängig vom Zoom)
      const top = t.y + (row.getBoundingClientRect().top - contentTop) / scale;
      out.push(...svgLines(lines, { left: t.x + padL + indent, right: t.x + t.w - padR, top, lh, align: t.align }));
    });
    return out;
  }

  private exportName(ext: string): string {
    return `${this.host.title?.() || 'Mindmap'}.${ext}`;
  }

  async exportSvg(): Promise<void> {
    const { svg } = this.buildSvg();
    await this.saveBlob(this.exportName('svg'), new Blob([svg], { type: 'image/svg+xml' }));
  }

  async exportPng(scale = 2): Promise<void> {
    const { svg, width, height } = this.buildSvg();
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const c = this.el.ownerDocument.createElement('canvas');
      c.width = Math.round(width * scale);
      c.height = Math.round(height * scale);
      const ctx = c.getContext('2d')!;
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, width, height);
      const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'));
      if (blob) await this.saveBlob(this.exportName('png'), blob);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  private async saveBlob(name: string, blob: Blob): Promise<void> {
    if (this.host.saveExport) return void (await this.host.saveExport(name, blob));
    const a = this.el.ownerDocument.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
}

/** Symbol bzw. Buchstabe einer Format-Schaltfläche. */
function formatGlyph(d: Document, f: (typeof FORMAT_BUTTONS)[number]): Element {
  if (f.ico) return icon(d, f.ico);
  const g = d.createElement('span');
  g.className = 'mm-fmt-glyph';
  g.textContent = f.glyph!;
  return g;
}

/** Farbfelder mit „Automatisch“ (null) vorneweg. */
function swatchGrid(
  d: Document,
  colors: string[],
  current: string | null,
  pick: (c: string | null) => void,
  cls = '',
  /** eigene Farbe über den Farbwähler (Vorschau beim Ziehen, Übernehmen beim Loslassen) */
  custom?: { live: (c: string) => void; commit: () => void },
): HTMLElement {
  const g = div(d, 'mm-swatches' + (cls ? ' ' + cls : ''));
  const same = (a: string | null, b: string | null) => (a ?? '').toUpperCase() === (b ?? '').toUpperCase();
  const add = (c: string | null) => {
    const b = d.createElement('button');
    b.type = 'button';
    b.className = 'mm-swatch' + (c === null ? ' mm-swatch-auto' : '') + (same(current, c) ? ' is-active' : '');
    b.title = c === null ? tr('Automatisch (Stilvorlage)') : c;
    b.setAttribute('aria-label', b.title);
    if (c === null) b.textContent = 'A';
    else b.style.background = c;
    b.addEventListener('click', () => pick(c));
    g.append(b);
  };
  add(null);
  for (const c of colors) add(c);
  if (custom) {
    const own = current !== null && !colors.some((c) => same(c, current));
    const l = d.createElement('label');
    l.className = 'mm-swatch mm-swatch-custom' + (own ? ' is-active' : '');
    l.title = own ? tr('Eigene Farbe ({0})', current) : tr('Eigene Farbe wählen');
    if (own) l.style.background = current!;
    const input = d.createElement('input');
    input.type = 'color';
    input.value = current && /^#[0-9a-f]{6}$/i.test(current) ? current.toLowerCase() : '#888888';
    input.setAttribute('aria-label', tr('Eigene Farbe wählen'));
    input.addEventListener('input', () => {
      l.style.background = input.value;
      l.classList.add('is-active');
      custom.live(input.value.toUpperCase());
    });
    input.addEventListener('change', () => custom.commit());
    l.append(input);
    g.append(l);
  }
  return g;
}

/** Rechteck aus zwei Eckpunkten */
/**
 * Eingabe im Thema zerlegen: „Begriff :: Punkt 1“ und weitere Zeilen (⇧↵) als
 * Stichpunkte der Erklärung. Ohne „::“ werden Zeilenumbrüche zu Leerzeichen.
 */
function parseNodeInput(value: string): { text: string; explain: string[] } {
  const lines = value.split('\n');
  let text: string;
  let points: string[] = [];
  const first = splitExplain(lines[0]);
  const at = lines.findIndex((l, i) => i > 0 && /^\s*::(\s|$)/.test(l));
  if (first) {
    text = first.text;
    points = [first.rest, ...lines.slice(1)];
  } else if (at > 0) {
    text = lines.slice(0, at).join(' ');
    points = lines.slice(at);
  } else {
    return { text: value.replace(/\s*\n\s*/g, ' ').trim(), explain: [] };
  }
  const explain = points.map((p) => p.trim().replace(/^(?:[-*+•][ \t]+|::[ \t]*)/, '').trim()).filter(Boolean);
  return { text: text.replace(/\s+/g, ' ').trim(), explain };
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;

function rectFrom(a: Point, b: Point): Rect {
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) };
}

/** Punkt auf dem Rand von `r` in Richtung `to` (von der Mitte aus), etwas nach außen versetzt. */
function edgePoint(r: Rect, to: Point, gap = 3): Point {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const dx = to.x - cx;
  const dy = to.y - cy;
  const len = Math.hypot(dx, dy) || 1;
  const k = Math.min(dx ? r.w / 2 / Math.abs(dx) : Infinity, dy ? r.h / 2 / Math.abs(dy) : Infinity);
  return { x: cx + dx * k + (dx / len) * gap, y: cy + dy * k + (dy / len) * gap };
}

function clampWidth(w: number): number {
  return Math.min(900, Math.max(90, w));
}

/** Prüft, ob `text` an Position `at` die Marke `mark` trägt (ohne * mit ** zu verwechseln). */
function markAt(text: string, at: number, mark: string, forward: boolean): boolean {
  const s = forward ? text.slice(at, at + mark.length) : text.slice(at - mark.length, at);
  if (s !== mark) return false;
  if (mark !== '*') return true;
  // einzelnes * gehört nicht zu ** (fett); *** ist fett + kursiv
  const run = (i: number, step: number) => {
    let n = 0;
    while (text[i] === '*') {
      n++;
      i += step;
    }
    return n;
  };
  const n = forward ? run(at, 1) : run(at - 1, -1);
  return n === 1 || n === 3;
}

/**
 * Markierten Text mit Markdown-Zeichen umschließen oder sie wieder entfernen.
 * Über mehrere Zeilen wird jede Zeile einzeln ausgezeichnet (Inline-Markdown endet am Zeilenende).
 */
function wrapSelection(input: HTMLTextAreaElement, before: string, after: string, placeholder: string): void {
  const v = input.value;
  let s = input.selectionStart;
  let e = input.selectionEnd;
  // Leerzeichen am Rand gehören nicht in die Auszeichnung (** x** wäre kein Fettdruck)
  while (s < e && /\s/.test(v[s])) s++;
  while (e > s && /\s/.test(v[e - 1])) e--;
  const sel = v.slice(s, e);

  if (sel.includes('\n')) {
    const PREFIX = /^(\s*(?:[-*+]\s+(?:\[[ xX]\]\s+)?|\d+[.)]\s+|#{1,6}\s+)?)(.*?)(\s*)$/;
    const parts = sel.split('\n').map((l) => PREFIX.exec(l)!);
    const wrapped = (c: string) => c.length >= before.length + after.length && markAt(c, 0, before, true) && markAt(c, c.length, after, false);
    const all = parts.every((m) => !m[2] || wrapped(m[2]));
    const out = parts
      .map((m) => {
        if (!m[2]) return m[0];
        const c = all ? m[2].slice(before.length, m[2].length - after.length) : wrapped(m[2]) ? m[2] : before + m[2] + after;
        return m[1] + c + m[3];
      })
      .join('\n');
    input.setRangeText(out, s, e, 'select');
    return;
  }

  if (!sel && !placeholder) {
    // ohne Markierung: Zeichen einfügen, Schreibmarke dazwischen; ein zweiter Klick nimmt sie wieder weg
    if (markAt(v, s, before, false) && markAt(v, s, after, true)) {
      input.setRangeText('', s - before.length, s + after.length, 'end');
    } else {
      input.setRangeText(before + after, s, s, 'end');
      input.setSelectionRange(s + before.length, s + before.length);
    }
  } else if (sel && markAt(v, s, before, false) && markAt(v, e, after, true)) {
    // schon ausgezeichnet: Zeichen außen entfernen
    input.setRangeText(sel, s - before.length, e + after.length, 'select');
  } else if (sel.length >= before.length + after.length && markAt(sel, 0, before, true) && markAt(sel, sel.length, after, false)) {
    input.setRangeText(sel.slice(before.length, sel.length - after.length), s, e, 'select');
  } else {
    const inner = sel || placeholder;
    input.setRangeText(before + inner + after, s, e, 'end');
    input.setSelectionRange(s + before.length, s + before.length + inner.length);
  }
}

/** [Text](Adresse) einfügen; die Adresse bzw. der Text ist danach markiert. */
function insertLink(input: HTMLTextAreaElement): void {
  const s = input.selectionStart;
  const e = input.selectionEnd;
  const sel = input.value.slice(s, e).trim();
  if (/^https?:\/\/\S+$/.test(sel)) {
    input.setRangeText(`[Link](${sel})`, s, e, 'end');
    input.setSelectionRange(s + 1, s + 5);
    return;
  }
  const text = sel || tr('Linktext');
  input.setRangeText(`[${text}](https://)`, s, e, 'end');
  const urlStart = s + text.length + 3;
  input.setSelectionRange(urlStart, urlStart + 8);
}

/** Bereich der markierten Zeilen (ganze Zeilen). */
function lineRange(input: HTMLTextAreaElement): [number, number] {
  const v = input.value;
  const s = v.lastIndexOf('\n', input.selectionStart - 1) + 1;
  let e = v.indexOf('\n', input.selectionEnd > input.selectionStart ? input.selectionEnd - 1 : input.selectionEnd);
  if (e < 0) e = v.length;
  return [s, e];
}

/** Aufzählungszeichen „- “ für die markierten Zeilen ein- oder ausschalten. */
function toggleList(input: HTMLTextAreaElement): void {
  const [s, e] = lineRange(input);
  const lines = input.value.slice(s, e).split('\n');
  const LI = /^(\s*)[-*+]\s+/;
  const all = lines.every((l) => !l.trim() || LI.test(l));
  const out = lines.map((l) => (!l.trim() ? l : all ? l.replace(LI, '$1') : LI.test(l) ? l : l.replace(/^(\s*)/, '$1- '))).join('\n');
  input.setRangeText(out, s, e, 'end');
  if (lines.length > 1) input.setSelectionRange(s, s + out.length);
}

/** Markierte Zeilen mit Tab ein- bzw. ausrücken. */
function indentLines(input: HTMLTextAreaElement, out: boolean): void {
  const [s, e] = lineRange(input);
  const lines = input.value.slice(s, e).split('\n');
  const res = lines.map((l) => (out ? l.replace(/^(\t| {1,4})/, '') : '\t' + l)).join('\n');
  const single = lines.length === 1 && input.selectionStart === input.selectionEnd;
  const caret = input.selectionStart + (res.length - (e - s));
  input.setRangeText(res, s, e, 'end');
  if (single) input.setSelectionRange(Math.max(s, caret), Math.max(s, caret));
  else input.setSelectionRange(s, s + res.length);
  input.dispatchEvent(new Event('input'));
}

/** Farbauswahl für Zweige: erst die eigene Palette, dann die Standardfarben (ohne Doppelte). */
function colorChoices(palette: string[] | null): string[] {
  if (!palette?.length) return COLOR_CHOICES;
  const own = palette.map((c) => c.toUpperCase());
  return [...own, ...COLOR_CHOICES.filter((c) => !own.includes(c.toUpperCase()))].slice(0, 17);
}

/** Vollständig durchsichtige Farbe (berechneter Stil)? */
function isTransparent(color: string): boolean {
  if (color === 'transparent' || color === 'rgba(0, 0, 0, 0)') return true;
  return /\/\s*0(?:\.0+)?\s*\)$/.test(color) || /^rgba\(.*,\s*0(?:\.0+)?\)$/.test(color);
}

/**
 * Berechnete Farben wie „color(srgb 1 0.5 0 / 0.6)“ (aus color-mix) in rgba()
 * umwandeln, damit auch ältere SVG-Programme sie verstehen.
 */
function svgColor(color: string): string {
  const m = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.e-]+%?))?\)$/.exec(color.trim());
  if (!m) return color;
  const ch = (v: string) => Math.round(Math.min(1, Math.max(0, parseFloat(v))) * 255);
  let a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
  a = Math.round(Math.min(1, Math.max(0, a)) * 1000) / 1000;
  return a >= 1 ? `rgb(${ch(m[1])}, ${ch(m[2])}, ${ch(m[3])})` : `rgba(${ch(m[1])}, ${ch(m[2])}, ${ch(m[3])}, ${a})`;
}

/** Drei Farbpunkte als Vorschau einer Stilvorlage. */
function themeDots(d: Document, t: Theme): HTMLElement {
  const w = div(d, 'mm-theme-dots');
  for (const c of t.palette.slice(0, 3)) {
    const dot = d.createElement('i');
    dot.style.background = c;
    w.append(dot);
  }
  return w;
}

/** Element ein- oder ausblenden (gleichbedeutend mit display: none). */
function setShown(el: HTMLElement | SVGElement, shown: boolean): void {
  el.style.display = shown ? '' : 'none';
}

/** Element sichtbar machen oder unsichtbar, ohne dass es seinen Platz verliert. */
function setVisible(el: HTMLElement | SVGElement, visible: boolean): void {
  el.style.visibility = visible ? '' : 'hidden';
}

/**
 * Textstelle (Knoten und Zeichenversatz) unter einem Bildschirmpunkt.
 * Standard ist `caretPositionFromPoint`. Nur Browser ohne diese Methode
 * (ältere Safari-Versionen, z. B. unter iOS) nutzen ersatzweise `caretRangeFromPoint`.
 */
function caretFromPoint(d: Document, x: number, y: number): { node: Node; offset: number } | null {
  // Laufzeitprüfung: laut Typen gibt es die Methode immer, in älteren Browsern fehlt sie aber
  const std = d as Partial<Pick<Document, 'caretPositionFromPoint'>>;
  if (std.caretPositionFromPoint) {
    const p = d.caretPositionFromPoint(x, y);
    return p ? { node: p.offsetNode, offset: p.offset } : null;
  }
  // Rückfall nur für Browser ohne caretPositionFromPoint
  const legacy = d as unknown as { caretRangeFromPoint?: (x: number, y: number) => Range | null };
  const r = legacy.caretRangeFromPoint?.(x, y);
  return r ? { node: r.startContainer, offset: r.startOffset } : null;
}

/** Benötigte Höhe eines Eingabefelds für seinen Inhalt (kurz auf Höhe 0 gesetzt, siehe .mm-measure). */
function measureHeight(input: HTMLTextAreaElement): number {
  input.classList.add('mm-measure');
  const h = input.scrollHeight;
  input.classList.remove('mm-measure');
  return h;
}

function div(d: Document, cls: string): HTMLDivElement {
  const e = d.createElement('div');
  e.className = cls;
  return e;
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Ein Textstück mit einheitlicher Darstellung (für den Export mit Formatierung). */
interface Run {
  text: string;
  family: string;
  size: string;
  weight: string;
  style: string;
  color: string;
  strike: boolean;
  /** Hintergrund (==markiert==) */
  bg: string | null;
}

interface RunLine {
  pieces: { run: Run; text: string; w: number }[];
  width: number;
}

/** Text eines gezeichneten Elements in Stücke gleicher Schrift, Farbe und Auszeichnung zerlegen. */
function inlineRuns(root: HTMLElement, strikeAll: boolean): Run[] {
  const runs: Run[] = [];
  const d = root.ownerDocument;
  const walker = d.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    let text: string;
    let el: HTMLElement;
    if (n.nodeType === Node.TEXT_NODE) {
      text = (n.textContent ?? '').replace(/\s+/g, ' ');
      el = n.parentElement!;
    } else if ((n as HTMLElement).tagName === 'IMG') {
      text = '🖼 ' + ((n as HTMLImageElement).alt || '');
      el = (n as HTMLElement).parentElement!;
    } else continue;
    if (!text) continue;
    const cs = getComputedStyle(el);
    const mark = el.closest('mark');
    const run: Run = {
      text,
      family: cs.fontFamily,
      size: cs.fontSize,
      weight: cs.fontWeight,
      style: cs.fontStyle,
      color: cs.color,
      strike: strikeAll || !!el.closest('del, s'),
      bg: mark && root.contains(mark) ? getComputedStyle(mark).backgroundColor : null,
    };
    const prev = runs[runs.length - 1];
    if (prev && sameRun(prev, run)) prev.text += text;
    else runs.push(run);
  }
  return runs;
}

function sameRun(a: Run, b: Run): boolean {
  return a.family === b.family && a.size === b.size && a.weight === b.weight && a.style === b.style &&
    a.color === b.color && a.strike === b.strike && a.bg === b.bg;
}

/** Wortweise umbrechen; jedes Wort wird in seiner eigenen Schrift gemessen. */
function wrapRuns(ctx: CanvasRenderingContext2D, runs: Run[], maxW: number): RunLine[] {
  const lines: RunLine[] = [];
  let line: RunLine = { pieces: [], width: 0 };
  const trimEnd = (l: RunLine) => {
    while (l.pieces.length && !l.pieces[l.pieces.length - 1].text.trim()) l.width -= l.pieces.pop()!.w;
  };
  for (const run of runs) {
    ctx.font = `${run.style} ${run.weight} ${run.size} ${run.family}`;
    for (const tok of run.text.split(/(\s+)/)) {
      if (!tok) continue;
      const space = !tok.trim();
      if (space && !line.pieces.length) continue;
      const w = ctx.measureText(space ? ' ' : tok).width;
      if (!space && line.pieces.length && line.width + w > maxW) {
        trimEnd(line);
        lines.push(line);
        line = { pieces: [], width: 0 };
      }
      const last = line.pieces[line.pieces.length - 1];
      if (last && last.run === run) {
        last.text += space ? ' ' : tok;
        last.w += w;
      } else line.pieces.push({ run, text: space ? ' ' : tok, w });
      line.width += w;
    }
  }
  trimEnd(line);
  if (line.pieces.length || !lines.length) lines.push(line);
  return lines;
}

/** Umbrochene Zeilen als SVG: Markierungen als Flächen, Text als tspans. */
function svgLines(
  lines: RunLine[],
  o: { left: number; right: number; top: number; lh: number; align: TextAlign },
): string[] {
  const out: string[] = [];
  lines.forEach((line, i) => {
    const y = o.top + o.lh / 2 + i * o.lh;
    const x0 = o.align === 'center' ? (o.left + o.right - line.width) / 2 : o.align === 'right' ? o.right - line.width : o.left;
    let x = x0;
    for (const p of line.pieces) {
      if (p.run.bg) {
        const fs = parseFloat(p.run.size);
        out.push(`<rect x="${x - 1}" y="${y - fs * 0.62}" width="${p.w + 2}" height="${fs * 1.24}" rx="2" fill="${p.run.bg}"/>`);
      }
      x += p.w;
    }
    const spans = line.pieces
      .map(
        (p) =>
          `<tspan font-family="${esc(p.run.family)}" font-size="${p.run.size}" font-weight="${p.run.weight}" ` +
          `font-style="${p.run.style}" fill="${p.run.color}"${p.run.strike ? ' text-decoration="line-through"' : ''}>${esc(p.text)}</tspan>`,
      )
      .join('');
    out.push(`<text x="${x0}" y="${y}" dominant-baseline="central" style="white-space:pre">${spans}</text>`);
  });
  return out;
}
