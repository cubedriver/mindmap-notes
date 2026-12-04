// Hilfe: kleine Info-Symbole an den Bedienelementen. Fährt man darüber, erscheint
// eine Karte mit kurzer Erklärung, Schritten, Tastenkürzeln und einer Grafik.
// Die Info-Symbole liegen in einer eigenen Ebene über dem Editor, damit sie auch an
// ausgegrauten Knöpfen funktionieren und die Leisten selbst unverändert bleiben.

import { icon, markupNodes } from './icons.ts';
import { HELP_EN } from './help-en.ts';
import { getLang, setLang, tr, type Lang } from './i18n.ts';

export interface HelpEntry {
  /** Ort im Editor, z. B. „Werkzeugleiste · Thema“ */
  kicker: string;
  title: string;
  text: string;
  steps?: string[];
  /** Tastenkürzel bzw. Mausgesten: [Taste, Wirkung] */
  keys?: [string, string][];
  /** Hinweis, wenn der Knopf gerade ausgegraut ist */
  needs?: string;
  /** Symbol im Titel (Name aus icons.ts) */
  icon?: string;
  /** Grafik (Name in ART) */
  art: string;
}

const ADD = 'Werkzeugleiste · Hinzufügen';
const LOOK = 'Werkzeugleiste · Gestalten';
const TOPIC = 'Werkzeugleiste · Thema';
const HIST = 'Werkzeugleiste · Verlauf';
const VIEW = 'Werkzeugleiste · Ansicht & Stil';
const BAR = 'Werkzeugleiste';
const NODE = 'ein gewähltes Thema';

/** Hilfetexte, Schlüssel = data-help am Bedienelement (bei Knöpfen der Symbolname). */
export const HELP: Record<string, HelpEntry> = {
  child: {
    kicker: ADD,
    title: 'Unterthema hinzufügen',
    text: 'Hängt ein neues Thema unter das gewählte Thema. Ist nichts gewählt, entsteht ein neues Hauptthema.',
    steps: ['Thema anklicken', 'Tab drücken und lostippen', 'Enter beendet, Tab legt gleich das nächste Unterthema an'],
    keys: [['Tab', 'Unterthema'], ['⇧ Tab', 'zum Elternthema springen']],
    art: 'child',
  },
  sibling: {
    kicker: ADD,
    title: 'Nachbarthema hinzufügen',
    text: 'Legt ein Thema auf derselben Ebene direkt unter dem gewählten an. So entstehen Listen in einem Zweig.',
    keys: [['↵', 'Nachbar dahinter'], ['⇧ ↵', 'Nachbar davor'], ['⌘ ↑ / ⌘ ↓', 'Reihenfolge ändern']],
    needs: NODE,
    art: 'sibling',
  },
  textbox: {
    kicker: ADD,
    title: 'Textbox für Bemerkungen',
    text: 'Freier Zettel auf der Fläche, unabhängig von den Themen. Mehrzeilig, mit Aufzählungen, Zwischenüberschriften und Checkboxen.',
    steps: ['Ziehen verschiebt die Box, der rechte Rand ändert die Breite', 'Stecknadel in der Leiste heftet sie an ein Thema'],
    keys: [['⇧ Doppelklick', 'Textbox auf der Fläche'], ['⌘ ↵ / Esc', 'Schreiben beenden']],
    art: 'textbox',
  },
  palette: {
    kicker: LOOK,
    title: 'Farbe & Deckkraft',
    text: 'Eigene Rahmen- und Hintergrundfarbe für Themen, Textboxen und Umrandungen. Bei Themen färbt der Rahmen auch Linie und Unterthemen.',
    steps: ['Bunter Punkt = eigene Farbe', 'Regler = Deckkraft nur dieses Elements', '„Standard“ = wieder die Einstellung der Mindmap'],
    keys: [['Rechtsklick', 'öffnet dasselbe am Element']],
    needs: 'ein gewähltes Element',
    art: 'palette',
  },
  format: {
    kicker: LOOK,
    title: 'Textformat',
    text: 'Schriftgröße, Textfarbe und Auszeichnungen für Themen und Textboxen. Bei Textboxen auch Ausrichtung und Darstellung (Zettel, Rahmen, reiner Text).',
    keys: [['⌘ B', 'fett'], ['⌘ I', 'kursiv'], ['⇧ ⌘ H', 'markiert'], ['⌘ K', 'Link']],
    needs: 'ein gewähltes Thema oder eine Textbox',
    art: 'format',
  },
  group: {
    kicker: LOOK,
    title: 'Umranden',
    text: 'Fasst zusammengehörige Elemente in einem gestrichelten Rahmen mit Titel zusammen. Im Markdown wird der Titel zum Tag an jedem Thema.',
    steps: ['Mehrere Elemente wählen: ⇧ Klick oder ⇧ Ziehen', '⌘ G drücken und einen Titel tippen'],
    keys: [['⌘ G', 'umranden'], ['⇧ ⌘ G', 'Umrandung entfernen']],
    needs: 'ein gewähltes Element',
    art: 'group',
  },
  check: {
    kicker: TOPIC,
    title: 'Checkbox ein/aus',
    text: 'Macht das gewählte Thema zur Aufgabe mit Checkbox, ein zweiter Klick entfernt sie wieder. Im Markdown steht dann - [ ] bzw. - [x].',
    keys: [['⌘ ↵', 'erledigt umschalten'], ['Klick auf ☐', 'erledigt umschalten']],
    needs: NODE,
    art: 'check',
  },
  note: {
    kicker: TOPIC,
    title: 'Notiz zum Thema',
    text: 'Längerer Fließtext zum Thema. In der Mindmap zeigt ein kleines Symbol, dass es eine Notiz gibt; im Markdown steht sie als normaler Text unter dem Thema.',
    needs: NODE,
    art: 'note',
  },
  explain: {
    kicker: TOPIC,
    title: 'Erklärung zum Begriff',
    text: 'Macht aus einem Thema eine Lernkarte: Die Mindmap zeigt den Begriff, die Erklärung erscheint beim Darüberfahren oder aufgeklappt.',
    steps: ['Im Thema „Begriff :: Erklärung“ tippen', '⇧ ↵ fügt einen weiteren Stichpunkt hinzu', 'Symbol am Thema anklicken klappt die Erklärung auf'],
    needs: NODE,
    art: 'explain',
  },
  relation: {
    kicker: TOPIC,
    title: 'Querverbindung',
    text: 'Pfeil mit Beschriftung zwischen zwei beliebigen Themen, auch über Zweige hinweg. Im Markdown: → Beschriftung: Ziel.',
    steps: ['Ausgangsthema wählen, Knopf drücken', 'Zielthema anklicken (Esc bricht ab)', 'Beschriftung tippen, z. B. „verursacht“'],
    needs: NODE,
    art: 'relation',
  },
  collapse: {
    kicker: TOPIC,
    title: 'Zweig ein- und ausklappen',
    text: 'Blendet die Unterthemen aus, damit große Mindmaps übersichtlich bleiben. Ein Kreis zeigt, wie viele Themen versteckt sind.',
    keys: [['Leertaste', 'ein-/ausklappen']],
    needs: NODE,
    art: 'collapse',
  },
  trash: {
    kicker: TOPIC,
    title: 'Löschen',
    text: 'Entfernt das gewählte Element. Bei einem Thema verschwinden auch alle Unterthemen, bei einer Umrandung nur der Rahmen.',
    keys: [['Entf / ⌫', 'löschen'], ['⌘ Z', 'zurückholen']],
    needs: 'ein gewähltes Element',
    art: 'trash',
  },
  undo: {
    kicker: HIST,
    title: 'Rückgängig',
    text: 'Nimmt den letzten Schritt zurück: Text, Verschieben, Farben, Löschen. Jeder Schritt landet sofort auch im Markdown.',
    keys: [['⌘ Z', 'rückgängig'], ['⇧ ⌘ Z', 'wiederholen']],
    needs: 'ein vorheriger Schritt',
    art: 'undo',
  },
  redo: {
    kicker: HIST,
    title: 'Wiederholen',
    text: 'Stellt einen zurückgenommenen Schritt wieder her. Nach einer neuen Änderung ist der Weg nach vorn wieder leer.',
    keys: [['⇧ ⌘ Z', 'wiederholen'], ['⌘ Z', 'rückgängig']],
    needs: 'ein zurückgenommener Schritt',
    art: 'undo',
  },
  theme: {
    kicker: VIEW,
    title: 'Stilvorlage',
    text: '17 Vorlagen mit Vorschau, hell und dunkel: Formen, Linien, Schriften und Farben in einem Klick. „Obsidian“ passt sich dem hellen oder dunklen Theme an.',
    icon: 'palette',
    art: 'theme',
  },
  swatches: {
    kicker: VIEW,
    title: 'Farbpalette & Transparenz',
    text: 'Eigene Zweigfarben zur Stilvorlage und die Deckkraft aller Hintergründe. Paletten lassen sich als Vorlage speichern und in jeder Mindmap anwenden.',
    steps: ['Farbe anklicken = ändern, × = entfernen, + = hinzufügen', 'Name eingeben und „Speichern“ legt eine Vorlage an', 'Klick auf eine Vorlage wendet sie an'],
    art: 'swatches',
  },
  focus: {
    kicker: VIEW,
    title: 'Autofokus',
    text: 'Blendet alles außer dem gewählten Zweig ab. Ideal zum Lernen oder Präsentieren, wenn die Mindmap groß wird.',
    art: 'focus',
  },
  'explain-all': {
    kicker: VIEW,
    title: 'Alle Erklärungen zeigen',
    text: 'Klappt die Erklärungen aller Begriffe gleichzeitig auf. Ausgeschaltet erscheinen sie nur beim Darüberfahren, gut zum Abfragen.',
    art: 'explain-all',
  },
  borders: {
    kicker: VIEW,
    title: 'Zweige umrahmen',
    text: 'Hinterlegt jeden Hauptzweig mit einer Fläche in seiner Farbe. So sieht man auf einen Blick, was zusammengehört.',
    art: 'borders',
  },
  outline: {
    kicker: VIEW,
    title: 'Gliederung',
    text: 'Seitenleiste mit allen Themen als eingerückte Liste, dazu Bemerkungen, Querverbindungen und Umrandungen. Ein Klick wählt das Element in der Mindmap.',
    art: 'outline',
  },
  tidy: {
    kicker: VIEW,
    title: 'Automatisch anordnen',
    text: 'Setzt alle von Hand verschobenen Themen auf die automatische Anordnung zurück: Zweige links und rechts, sauber ausbalanciert.',
    keys: [['⌘ Z', 'macht es rückgängig']],
    art: 'tidy',
  },
  share: {
    kicker: BAR,
    title: 'Exportieren',
    text: 'Speichert die Mindmap als Bild neben der Notiz. Formatierung und Farben bleiben erhalten.',
    steps: ['PNG: zum Teilen, Einfügen, Drucken', 'SVG: verlustfrei skalierbar', 'PDF: PNG z. B. in der Vorschau als PDF sichern'],
    art: 'share',
  },
  markdown: {
    kicker: BAR,
    title: 'Als Markdown bearbeiten',
    text: 'Zeigt die Notiz als normalen Text. Überschriften und Listen sind die Themen; jede Änderung dort erscheint sofort wieder in der Mindmap.',
    art: 'markdown',
  },
  help: {
    kicker: BAR,
    title: 'Hilfe',
    text: 'Das Fragezeichen unten links blendet die Info-Symbole ein oder aus. Sie erscheinen, sobald die Maus über einem Bedienelement ist; über dem Info-Symbol zeigt sich die Erklärung, ein Klick hält die Karte offen.',
    keys: [['Esc', 'Karte schließen']],
    art: 'help',
  },
  zoom: {
    kicker: 'Ansicht',
    title: 'Zoom & Einpassen',
    text: 'Vergrößern und verkleinern von 15 bis 300 %. Ein Klick auf die Prozentzahl setzt 100 %, der Pfeil-Rahmen passt alles ins Fenster.',
    keys: [['⌘ + / ⌘ −', 'zoomen'], ['⌘ Scrollen', 'zoomen (auch Pinch)'], ['Scrollen', 'Fläche verschieben']],
    icon: 'zoom-in',
    art: 'zoom',
  },
  title: {
    kicker: 'Mindmap',
    title: 'Name der Mindmap',
    text: 'Klicken und tippen benennt die Mindmap um. In Obsidian wird dabei die Datei umbenannt und Links im Vault werden angepasst.',
    keys: [['↵', 'übernehmen'], ['Esc', 'verwerfen']],
    icon: 'pencil',
    art: 'title',
  },
  crumbs: {
    kicker: 'Sub-Mindmaps',
    title: 'Ebenen-Pfad',
    text: 'Du bist in einer Sub-Mindmap. Der Pfad zeigt, wo sie liegt; ein Klick auf eine Ebene zoomt wieder hinaus.',
    keys: [['Esc', 'eine Ebene zurück'], ['⇧ ⌘ ↑', 'eine Ebene zurück'], ['⇧ ⌘ ↓', 'Sub-Mindmap öffnen']],
    icon: 'submap',
    art: 'crumbs',
  },
  elbar: {
    kicker: 'Am gewählten Element',
    title: 'Element-Leiste',
    text: 'Erscheint am gewählten Element und zeigt nur, was dort passt: Farbe, Erklärung, Querverbindung, Bemerkung anheften und Umranden.',
    steps: [
      'Stapel-Symbol: Thema zum Kern einer Sub-Mindmap machen',
      'Textbox: Stecknadel heftet sie an ein Thema',
      'Querverbindung: beschriften, umkehren, löschen',
    ],
    icon: 'note-pin',
    art: 'elbar',
  },
  formatbar: {
    kicker: 'Beim Schreiben',
    title: 'Formatleiste',
    text: 'Erscheint über dem Text, solange du schreibst. Markierten Text fett, kursiv, durchgestrichen, markiert, als Code oder als Link auszeichnen.',
    keys: [['⌘ B', 'fett'], ['⌘ I', 'kursiv'], ['⇧ ⌘ X', 'durchgestrichen'], ['⌘ K', 'Link']],
    icon: 'format',
    art: 'formatbar',
  },
  lang: {
    kicker: BAR,
    title: 'Sprache',
    text: 'Schaltet die Oberfläche zwischen Deutsch und Englisch um. Die Wahl gilt für alle Mindmaps und bleibt gespeichert; deine Inhalte bleiben unverändert.',
    icon: 'globe',
    art: 'lang',
  },
  canvas: {
    kicker: 'Grundlagen',
    title: 'Bedienung mit Maus und Tastatur',
    text: 'Alles Wichtige auf einen Blick. Jede Änderung wird sofort als normales Markdown gespeichert.',
    keys: [
      ['Doppelklick', 'neues Hauptthema'],
      ['⇧ Doppelklick', 'Textbox'],
      ['Klick ins Thema', 'Text bearbeiten'],
      ['Thema ziehen', 'verschieben, auf Thema = umhängen'],
      ['⇧ Klick / ⇧ Ziehen', 'mehrere wählen'],
      ['Rechtsklick', 'Farbe & Deckkraft'],
      ['Pfeiltasten', 'zwischen Themen wechseln'],
      ['⌘ C / ⌘ V', 'Zweige als Markdown-Liste'],
    ],
    icon: 'mindmap',
    art: 'canvas',
  },
};

// ───────────────────────── Grafiken ─────────────────────────
// Kleine SVG-Szenen (280 × 120). Farben kommen aus CSS-Variablen, damit sie in
// hellen und dunklen Themes passen; Animationen stehen in styles.css (.ha-*).

const textW = (s: string) => Math.round(s.length * 5.5 + 18);

function topic(cx: number, cy: number, label: string, cls = '', o: { w?: number; h?: number; root?: boolean; sel?: boolean } = {}): string {
  label = tr(label);
  const w = o.w ?? textW(label) + (o.root ? 8 : 0);
  const h = o.h ?? (o.root ? 24 : 20);
  const x = cx - w / 2;
  const y = cy - h / 2;
  const sel = o.sel ? `<rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" rx="${h / 2.4 + 4}" class="ha-sel"/>` : '';
  return `<g class="${cls}">${sel}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2.6}" class="ha-node${o.root ? ' ha-root' : ''}"/><text x="${cx}" y="${cy + 0.5}" class="ha-label${o.root ? ' ha-label-root' : ''}">${label}</text></g>`;
}

function edge(x1: number, y1: number, x2: number, y2: number, cls = ''): string {
  const m = (x1 + x2) / 2;
  return `<path d="M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}" class="ha-edge ${cls}" pathLength="1"/>`;
}

/** Thema mit Linie vom Elternthema (rechts davon); Farbe über die Klasse ha-c1 … ha-c5. */
function branch(px: number, py: number, cx: number, cy: number, label: string, color: string, cls = '', edgeCls = ''): string {
  const w = textW(tr(label));
  return `<g class="${color} ${cls}">${edge(px, py, cx - w / 2, cy, edgeCls)}${topic(cx, cy, label)}</g>`;
}

function key(x: number, y: number, label: string): string {
  label = tr(label);
  const w = Math.max(20, label.length * 6.2 + 12);
  return `<g class="ha-key"><rect x="${x}" y="${y}" width="${w}" height="19" rx="5"/><text x="${x + w / 2}" y="${y + 10}">${label}</text></g>`;
}

function caption(x: number, y: number, s: string, anchor = 'start'): string {
  return `<text x="${x}" y="${y}" class="ha-caption" text-anchor="${anchor}">${tr(s)}</text>`;
}

function cursor(x: number, y: number, cls = ''): string {
  return `<g transform="translate(${x} ${y})"><g class="ha-cursor ${cls}"><path d="M0 0V14.5L3.8 11 6.4 16.6 8.7 15.6 6.1 10.1H11.2Z"/></g></g>`;
}

function ring(x: number, y: number, cls = ''): string {
  return `<circle cx="${x}" cy="${y}" r="9" class="ha-ring ${cls}"/>`;
}

function bars(x: number, y: number, widths: number[], gap = 9, cls = 'ha-bar'): string {
  return widths.map((w, i) => `<rect x="${x}" y="${y + i * gap}" width="${w}" height="4" rx="2" class="${cls}"/>`).join('');
}

/** kleine, allgemeine Mindmap (für Vorschauen) */
function miniMap(ox: number, oy: number, s = 1): string {
  const kids: [number, number, string][] = [
    [-34, -20, 'ha-c1'],
    [-34, 20, 'ha-c3'],
    [34, -20, 'ha-c4'],
    [34, 20, 'ha-c2'],
  ];
  const lines = kids
    .map(([dx, dy, c]) => {
      const sx = dx < 0 ? -13 : 13;
      const ex = dx + (dx < 0 ? 9 : -9);
      return `<g class="${c}"><path d="M${sx} 0C${(sx + ex) / 2} 0 ${(sx + ex) / 2} ${dy} ${ex} ${dy}" class="ha-edge"/><rect x="${dx - 9}" y="${dy - 5}" width="18" height="10" rx="4" class="ha-node"/></g>`;
    })
    .join('');
  return `<g transform="translate(${ox} ${oy}) scale(${s})">${lines}<rect x="-13" y="-7" width="26" height="14" rx="5" class="ha-node ha-root"/></g>`;
}

const SPARKLE = '<path d="M11 3.5 12.6 8l4.4 1.6-4.4 1.6L11 15.6l-1.6-4.4L5 9.6 9.4 8z"/><path d="m18.5 14 .8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>';

function glyph(x: number, y: number, size: number, paths: string, cls = 'ha-glyph'): string {
  return `<g transform="translate(${x} ${y}) scale(${size / 24})" class="${cls}">${paths}</g>`;
}

const ART: Record<string, () => string> = {
  child: () =>
    topic(70, 60, 'Projekt', '', { root: true, sel: true }) +
    branch(103, 60, 196, 34, 'Ziele', 'ha-c4') +
    branch(103, 60, 196, 86, 'Neues Thema', 'ha-c3', 'ha-pop', 'ha-draw') +
    `<rect x="229" y="80" width="1.6" height="12" class="ha-caret ha-blink"/>` +
    key(14, 12, 'Tab'),

  sibling: () =>
    topic(62, 60, 'Reise', '', { root: true }) +
    branch(88, 60, 182, 32, 'Ziel', 'ha-c1', '', '') +
    `<rect x="${182 - 30}" y="${32 - 14}" width="60" height="28" rx="11" class="ha-sel"/>` +
    branch(88, 60, 186, 62, 'Budget', 'ha-c2', 'ha-pop', 'ha-draw') +
    branch(88, 60, 186, 92, 'Termine', 'ha-c5 ha-ghost') +
    key(14, 12, '↵'),

  textbox: () =>
    miniMap(70, 62, 1.1) +
    `<g class="ha-pop"><rect x="150" y="20" width="112" height="76" rx="7" class="ha-sticky"/>` +
    `<rect x="160" y="32" width="54" height="5" rx="2.5" class="ha-bar ha-strong"/>` +
    `<circle cx="163" cy="50" r="2" class="ha-dot"/><circle cx="163" cy="62" r="2" class="ha-dot"/>` +
    bars(169, 48, [70, 52], 12) +
    `<rect x="160" y="74" width="7" height="7" rx="2" class="ha-box"/>` +
    bars(171, 75.5, [48]) +
    `</g>` +
    cursor(236, 84, 'ha-tap') +
    ring(236, 84, 'ha-click') +
    ring(236, 84, 'ha-click ha-click-2') +
    caption(14, 110, '⇧ + Doppelklick auf die Fläche'),

  palette: () =>
    `<g class="ha-cycle-stroke">` +
    `<path d="M100 60C120 60 120 34 132 34" class="ha-edge ha-cyc"/><path d="M100 60C120 60 120 86 132 86" class="ha-edge ha-cyc"/>` +
    `<rect x="20" y="44" width="80" height="32" rx="12" class="ha-node ha-cyc ha-cyc-fill"/>` +
    `<text x="60" y="60.5" class="ha-label ha-label-root">${tr('Thema')}</text>` +
    `<rect x="132" y="26" width="34" height="16" rx="6" class="ha-node ha-cyc"/><rect x="132" y="78" width="34" height="16" rx="6" class="ha-node ha-cyc"/>` +
    `</g>` +
    `<g class="ha-panel-in"><rect x="184" y="14" width="84" height="92" rx="11" class="ha-panel"/>` +
    [0, 1, 2, 3]
      .map((i) => `<circle cx="${199 + i * 18}" cy="34" r="6.5" class="ha-sw ha-sw${i + 1}"/>`)
      .join('') +
    [0, 1, 2, 3]
      .map((i) => `<circle cx="${199 + i * 18}" cy="54" r="6.5" class="ha-sw ha-sw${i + 5}"/>`)
      .join('') +
    `<circle cx="199" cy="34" r="9.5" class="ha-sw-ring"/>` +
    `<rect x="194" y="78" width="64" height="5" rx="2.5" class="ha-track"/><circle cx="240" cy="80.5" r="6" class="ha-knob"/>` +
    `<text x="226" y="96" class="ha-mini" text-anchor="middle">${tr('Deckkraft')}</text></g>`,

  format: () =>
    `<rect x="18" y="26" width="168" height="34" rx="12" class="ha-node ha-root"/>` +
    `<text x="32" y="44" class="ha-label ha-start ha-bold">${tr('Fett')}</text>` +
    `<text x="64" y="44" class="ha-label ha-start ha-italic">${tr('kursiv')}</text>` +
    `<rect x="102" y="35" width="74" height="17" rx="3" class="ha-mark ha-grow"/>` +
    `<text x="107" y="44" class="ha-label ha-start">${tr('markiert')}</text>` +
    ['B', 'I', 'S', '='].map((s, i) => `<g class="ha-chip ha-pop" style="animation-delay:${0.12 * i}s"><rect x="${18 + i * 28}" y="78" width="22" height="22" rx="6"/><text x="${29 + i * 28}" y="89.5" class="${['ha-bold', 'ha-italic', 'ha-strike', ''][i]}">${s}</text></g>`).join('') +
    `<text x="140" y="97" class="ha-size" style="font-size:10px">A</text><text x="154" y="97" class="ha-size" style="font-size:14px">A</text><text x="172" y="97" class="ha-size" style="font-size:19px">A</text>` +
    `<g class="ha-pop" style="animation-delay:.4s"><rect x="204" y="18" width="62" height="86" rx="11" class="ha-panel"/>` +
    ['#1f2328', '#e5484d', '#3e8ef7', '#30a46c', '#f5a524', '#8e4ec6']
      .map((c, i) => `<circle cx="${222 + (i % 2) * 26}" cy="${36 + Math.floor(i / 2) * 25}" r="7.5" style="fill:${c}"/>`)
      .join('') +
    `</g>`,

  group: () =>
    `<rect x="18" y="20" width="108" height="88" rx="16" class="ha-groupbox ha-march"/>` +
    `<g class="ha-pop" style="animation-delay:.35s"><rect x="28" y="11" width="74" height="18" rx="9" class="ha-tag"/><text x="65" y="20.5" class="ha-tag-text">${tr('#Favoriten')}</text></g>` +
    topic(72, 50, 'Lissabon', 'ha-c3') +
    topic(72, 84, 'Porto', 'ha-c3') +
    topic(206, 66, 'Oslo', 'ha-c4 ha-ghost') +
    key(214, 12, '⌘ G'),

  check: () =>
    [
      [30, 'ha-done', 'Reisepass', true],
      [60, 'ha-anim-check', 'Ladegeräte', false],
      [90, '', 'Sonnencreme', false],
    ]
      .map(([y, cls, de, done], i) => {
        const yy = y as number;
        const label = tr(de as string);
        const tick = done || cls ? `<path d="M${33} ${yy}l3.5 3.5 6-7" class="ha-tick ${i === 1 ? 'ha-draw' : ''}" pathLength="1"/>` : '';
        return `<g class="ha-c${i + 2}"><rect x="20" y="${yy - 13}" width="${textW(label) + 28}" height="26" rx="9" class="ha-node"/><rect x="${29}" y="${yy - 7}" width="14" height="14" rx="4" class="ha-cb ${cls}"/>${tick}<text x="${52}" y="${yy + 0.5}" class="ha-label ha-start">${label}</text></g>`;
      })
      .join('') +
    cursor(40, 62, 'ha-tap') +
    ring(36, 60, 'ha-click') +
    key(214, 50, '⌘ ↵') +
    caption(232, 84, 'erledigt umschalten', 'middle'),

  note: () =>
    topic(66, 60, 'Ideen', '', { root: true, w: 74, sel: true }) +
    glyph(84, 53, 13, '<path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-10z"/><path d="M14 3.5v5h5"/>', 'ha-glyph ha-acc-stroke') +
    `<path d="M112 60L126 52V68Z" class="ha-panel-tip ha-pop"/>` +
    `<g class="ha-pop"><rect x="124" y="14" width="142" height="92" rx="11" class="ha-panel"/>` +
    `<text x="136" y="30" class="ha-mini ha-start">${tr('Notiz zu „{0}“ · Markdown', tr('Ideen'))}</text>` +
    `<rect x="134" y="38" width="122" height="58" rx="6" class="ha-field"/>` +
    bars(142, 46, [96, 104, 70, 88], 11) +
    `<rect x="232" y="79" width="1.6" height="9" class="ha-caret ha-blink"/></g>`,

  explain: () => {
    const term = tr('Mitochondrium');
    const def = tr('Kraftwerk');
    // Codezeile: Breite nach Textlänge (Festbreitenschrift)
    const cw = Math.max(120, Math.round((term.length + def.length + 4) * 5.4 + 20));
    return (
    `<g class="ha-code"><rect x="16" y="10" width="${cw}" height="20" rx="6"/><text x="26" y="20.5"><tspan class="ha-code-key">${term}</tspan> :: ${def}</text></g>` +
    topic(80, 56, 'Mitochondrium', 'ha-c3', { w: 104 }) +
    glyph(118, 50, 12, '<rect x="3.5" y="3.5" width="17" height="6" rx="2"/><path d="M8.5 14.5h12M8.5 18.5h8"/>', 'ha-glyph ha-c3-stroke') +
    `<g class="ha-pop" style="animation-delay:.2s"><rect x="48" y="74" width="176" height="40" rx="9" class="ha-excard"/>` +
    `<circle cx="60" cy="86" r="2.2" class="ha-dot"/><text x="68" y="86.5" class="ha-mini ha-start ha-ink">${tr('Kraftwerk der Zelle')}</text>` +
    `<circle cx="60" cy="101" r="2.2" class="ha-dot"/><text x="68" y="101.5" class="ha-mini ha-start ha-ink">${tr('erzeugt ATP · hat eigene DNA')}</text></g>` +
    cursor(118, 60, 'ha-hover') +
    key(222, 38, '⇧ ↵') +
    caption(239, 66, 'weiterer Punkt', 'middle')
    );
  },

  relation: () =>
    topic(66, 86, 'Regen', 'ha-c4') +
    topic(212, 34, 'Ernte', 'ha-c3', { sel: true }) +
    `<path d="M92 84C150 84 160 40 186 36" class="ha-rel ha-draw" pathLength="1"/>` +
    `<path d="M178 30.5 187.5 35.6 179.6 42.8" class="ha-rel-head ha-pop" style="animation-delay:.6s"/>` +
    `<g class="ha-pop" style="animation-delay:.75s"><rect x="112" y="51" width="64" height="18" rx="9" class="ha-rel-label"/><text x="144" y="60.5" class="ha-mini ha-ink" text-anchor="middle">${tr('verursacht')}</text></g>` +
    cursor(214, 38, 'ha-tap ha-late') +
    ring(212, 34, 'ha-click ha-late'),

  collapse: () =>
    topic(84, 60, 'Packliste', 'ha-c2', { root: true, sel: true }) +
    `<g class="ha-kids">` +
    branch(124, 60, 204, 26, 'Reisepass', 'ha-c2') +
    branch(124, 60, 204, 60, 'Ladegerät', 'ha-c2') +
    branch(124, 60, 204, 94, 'Sonnencreme', 'ha-c2') +
    `</g>` +
    `<g class="ha-count"><circle cx="134" cy="60" r="9" class="ha-count-bg"/><text x="134" y="60.5" class="ha-count-text">3</text></g>` +
    key(14, 96, 'Leertaste'),

  trash: () =>
    `<g class="ha-vanish">` +
    topic(80, 58, 'Entwurf', '', { root: true, sel: true }) +
    branch(108, 58, 172, 36, 'Idee A', 'ha-c1') +
    branch(108, 58, 172, 80, 'Idee B', 'ha-c1') +
    `</g>` +
    glyph(214, 30, 46, '<path d="M3.5 6.5h17M9 6.5V4.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M6 6.5l1 13a1.5 1.5 0 0 0 1.5 1.4h7a1.5 1.5 0 0 0 1.5-1.4l1-13"/><path d="M10 11v6M14 11v6"/>', 'ha-glyph ha-danger') +
    key(14, 96, 'Entf') +
    caption(58, 109, '⌘ Z holt alles zurück'),

  undo: () =>
    `<path d="M36 78H244" class="ha-track-line"/>` +
    [36, 105, 175, 244]
      .map((x, i) => {
        const stack = Array.from({ length: i + 1 }, (_, k) => `<rect x="${x - 9}" y="${60 - k * 7}" width="18" height="5" rx="2" class="ha-stack ${i === 3 ? 'ha-ghost' : ''}"/>`).join('');
        return `${stack}<circle cx="${x}" cy="78" r="${i === 2 ? 6 : 4.5}" class="${i === 2 ? 'ha-now' : i === 3 ? 'ha-future' : 'ha-past'}"/>`;
      })
      .join('') +
    `<path d="M172 90C160 108 120 108 108 90" class="ha-arrow ha-draw" pathLength="1"/><path d="M103 96 107.5 89 114.5 93.5" class="ha-arrow ha-pop" style="animation-delay:.5s"/>` +
    `<path d="M178 90C190 106 230 106 241 90" class="ha-arrow ha-arrow-soft"/>` +
    key(118, 12, '⌘ Z') +
    key(196, 12, '⇧ ⌘ Z'),

  theme: () => {
    const card = (x: number, bg: string, line: string, node: string, shape: 'r' | 'p' | 'u' | 's', dark: boolean, i: number) => {
      const rx = shape === 'p' ? 5 : shape === 's' ? 0 : 3;
      const kids = [
        [-16, -12],
        [-16, 12],
        [16, -12],
        [16, 12],
      ]
        .map(([dx, dy], k) => {
          const cx = x + 28 + dx;
          const cy = 50 + dy;
          const col = ['#e5484d', '#30a46c', '#3e8ef7', '#f5a524'][k];
          const n =
            shape === 'u'
              ? `<path d="M${cx - 8} ${cy + 3}H${cx + 8}" style="stroke:${col};stroke-width:1.6"/>`
              : `<rect x="${cx - 8}" y="${cy - 4}" width="16" height="8" rx="${rx}" style="fill:${shape === 'p' ? col + '33' : node};stroke:${col};stroke-width:1.1"/>`;
          return `<path d="M${x + 28 + (dx < 0 ? -7 : 7)} 50C${x + 28 + dx / 2} 50 ${x + 28 + dx / 2} ${cy} ${cx + (dx < 0 ? 8 : -8)} ${cy}" style="fill:none;stroke:${col};stroke-width:${line}"/>${n}`;
        })
        .join('');
      return `<g class="ha-pop" style="animation-delay:${0.08 * i}s"><rect x="${x}" y="18" width="56" height="64" rx="9" style="fill:${bg}" class="ha-theme-card"/>${kids}<rect x="${x + 20}" y="45" width="16" height="10" rx="${shape === 's' ? 0 : 4}" style="fill:${dark ? '#262a31' : '#fff'};stroke:${dark ? '#e6e8eb' : '#1f2328'};stroke-width:1.3"/></g>`;
    };
    return (
      card(16, '#ffffff', '1.4', '#ffffff', 'r', false, 0) +
      card(82, '#f6f8fb', '1.4', '#ffffff', 'p', false, 1) +
      card(148, '#1e2127', '1.4', '#262a31', 'r', true, 2) +
      card(214, '#f7f1e3', '1.2', '#fffbf2', 'u', false, 3) +
      `<rect x="78" y="14" width="64" height="72" rx="12" class="ha-pick"/>` +
      ['Klassisch', 'Kapsel', 'Nacht', 'Papier'].map((s, i) => `<text x="${44 + i * 66}" y="98" class="ha-mini ha-ink" text-anchor="middle">${tr(s)}</text>`).join('') +
      caption(140, 114, '17 Vorlagen · hell und dunkel', 'middle')
    );
  },

  swatches: () =>
    ['#e5484d', '#f5a524', '#30a46c', '#3e8ef7', '#8e4ec6']
      .map((c, i) => `<g class="ha-pop" style="animation-delay:${0.07 * i}s"><circle cx="${28 + i * 30}" cy="30" r="11" style="fill:${c}"/></g>`)
      .join('') +
    `<g class="ha-pop" style="animation-delay:.4s"><circle cx="178" cy="30" r="11" class="ha-add"/><path d="M178 25v10M173 30h10" class="ha-add-plus"/></g>` +
    `<text x="17" y="62" class="ha-mini ha-start">${tr('Deckkraft der Hintergründe')}</text>` +
    `<rect x="17" y="70" width="160" height="7" rx="3.5" class="ha-track ha-track-grad"/><circle cx="120" cy="73.5" r="7" class="ha-knob ha-slide"/>` +
    `<g class="ha-opac"><rect x="206" y="20" width="58" height="22" rx="8" class="ha-node ha-tint-c4"/><rect x="206" y="52" width="58" height="22" rx="8" class="ha-node ha-tint-c1"/></g>` +
    `<g class="ha-c4"><text x="235" y="31.5" class="ha-label">${tr('Thema')}</text></g><g class="ha-c1"><text x="235" y="63.5" class="ha-label">${tr('Thema')}</text></g>` +
    ['Pastell', 'Kräftig', 'Meine Farben']
      .map((de, i) => {
        const s = tr(de);
        const x = [17, 82, 147][i];
        const w = textW(s) + 14;
        return `<g class="ha-pop" style="animation-delay:${0.5 + 0.1 * i}s"><rect x="${x}" y="90" width="${w}" height="20" rx="10" class="ha-tpl"/><circle cx="${x + 10}" cy="100" r="3.5" style="fill:${['#f4a7b9', '#e5484d', '#3e8ef7'][i]}"/><text x="${x + 17}" y="100.5" class="ha-mini ha-start ha-ink">${s}</text></g>`;
      })
      .join(''),

  focus: () =>
    `<g class="ha-dim"><g class="ha-c1"><path d="M110 60C99 60 99 28 88 28" class="ha-edge"/>${topic(60, 28, 'Termine')}</g></g>` +
    `<g class="ha-dim"><g class="ha-c3"><path d="M110 60C99 60 99 92 88 92" class="ha-edge"/>${topic(62, 92, 'Budget')}</g></g>` +
    `<g class="ha-c4">${edge(170, 60, 188, 30)}${topic(222, 30, 'Reiseziel', '', { sel: true })}</g>` +
    `<g class="ha-dim"><g class="ha-c2">${edge(170, 60, 190, 92)}${topic(224, 92, 'Packliste')}</g></g>` +
    topic(140, 60, 'Urlaub', '', { root: true }),

  'explain-all': () =>
    glyph(14, 10, 22, '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>', 'ha-glyph ha-acc-stroke') +
    [
      [38, 'Zelle', 'Grundbaustein', 'ha-c3', 0],
      [86, 'Kern', 'enthält die DNA', 'ha-c4', 1],
    ]
      .map(([y, a, b, c, i]) => {
        const yy = y as number;
        return `<g class="${c}">${topic(84, yy, a as string, '', { w: 62 })}</g><g class="ha-pop" style="animation-delay:${0.25 * (i as number)}s"><rect x="128" y="${yy - 16}" width="136" height="32" rx="8" class="ha-excard"/><circle cx="140" cy="${yy}" r="2.2" class="ha-dot"/><text x="148" y="${yy + 0.5}" class="ha-mini ha-start ha-ink">${tr(b as string)}</text></g><path d="M115 ${yy}H128" class="ha-dash"/>`;
      })
      .join(''),

  borders: () =>
    `<rect x="12" y="14" width="96" height="92" rx="16" class="ha-region ha-region-c1 ha-pop"/>` +
    `<rect x="172" y="14" width="96" height="92" rx="16" class="ha-region ha-region-c4 ha-pop" style="animation-delay:.15s"/>` +
    `<g class="ha-c1"><path d="M116 60C100 60 100 36 92 36" class="ha-edge"/><path d="M116 60C100 60 100 84 92 84" class="ha-edge"/>${topic(60, 36, 'Flüge')}${topic(60, 84, 'Hotel')}</g>` +
    `<g class="ha-c4"><path d="M164 60C180 60 180 36 188 36" class="ha-edge"/><path d="M164 60C180 60 180 84 188 84" class="ha-edge"/>${topic(220, 36, 'Lissabon')}${topic(220, 84, 'Porto')}</g>` +
    topic(140, 60, 'Reise', '', { root: true }),

  outline: () =>
    miniMap(72, 60, 1.35) +
    `<g class="ha-panel-in"><rect x="150" y="10" width="118" height="100" rx="11" class="ha-panel"/>` +
    `<text x="162" y="26" class="ha-mini ha-start">${tr('Gliederung')}</text>` +
    [
      [0, 'ha-ink', 60, 'ha-root-dot'],
      [1, 'ha-c1', 52, ''],
      [2, 'ha-c1', 40, ''],
      [1, 'ha-c3', 58, ''],
      [1, 'ha-c4', 46, ''],
      [2, 'ha-c4', 36, ''],
    ]
      .map(([lvl, c, w], i) => {
        const x = 162 + (lvl as number) * 11;
        const y = 38 + i * 11.5;
        return `<g class="${c} ha-row" style="animation-delay:${0.06 * i}s"><circle cx="${x + 2}" cy="${y}" r="2.6" class="ha-cdot"/><rect x="${x + 9}" y="${y - 2}" width="${w}" height="4" rx="2" class="ha-bar"/></g>`;
      })
      .join('') +
    `</g>`,

  tidy: () =>
    glyph(12, 10, 22, SPARKLE, 'ha-glyph ha-acc-stroke ha-spin') +
    topic(78, 60, 'Ideen', '', { root: true }) +
    [
      [22, 'Farben', 'ha-c1', -34, 14],
      [47, 'Formen', 'ha-c2', 22, 26],
      [73, 'Texte', 'ha-c3', -18, -8],
      [98, 'Bilder', 'ha-c4', 30, -30],
    ]
      .map(([y, label, c, dx, dy]) => {
        const yy = y as number;
        const w = textW(tr(label as string));
        return `<g class="${c}"><g class="ha-tidy-edge">${edge(104, 60, 196 - w / 2, yy)}</g><g class="ha-tidy" style="--dx:${dx}px;--dy:${dy}px">${topic(196, yy, label as string)}</g></g>`;
      })
      .join(''),

  share: () =>
    `<rect x="14" y="18" width="104" height="84" rx="11" class="ha-panel"/>` +
    miniMap(66, 60, 1.05) +
    `<path d="M128 60H156" class="ha-arrow ha-draw" pathLength="1"/><path d="M150 54l7 6-7 6" class="ha-arrow ha-pop" style="animation-delay:.4s"/>` +
    [
      [172, 'PNG', '#3e8ef7', 0],
      [222, 'SVG', '#30a46c', 1],
    ]
      .map(
        ([x, label, c, i]) =>
          `<g class="ha-pop" style="animation-delay:${0.45 + 0.18 * (i as number)}s"><path d="M${x} 28a4 4 0 0 1 4-4h24l12 12v50a4 4 0 0 1-4 4h-32a4 4 0 0 1-4-4z" class="ha-file"/><path d="M${(x as number) + 28} 24v12h12" class="ha-file-fold"/><rect x="${(x as number) + 6}" y="64" width="32" height="15" rx="4" style="fill:${c}"/><text x="${(x as number) + 22}" y="72" class="ha-file-label">${label}</text></g>`,
      )
      .join(''),

  markdown: () =>
    `<g class="ha-md"><rect x="12" y="12" width="122" height="96" rx="10"/>` +
    [
      ['# Reise', 'ha-md-h1'],
      ['## Ziel', 'ha-md-h2'],
      ['- Lissabon', ''],
      ['- Porto', ''],
      ['## Budget', 'ha-md-h2'],
      ['- Flüge 600 €', ''],
    ]
      .map(([s, c], i) => `<text x="24" y="${30 + i * 14}" class="${c}">${tr(s)}</text>`)
      .join('') +
    `</g>` +
    `<path d="M139 50H153" class="ha-arrow ha-flow"/><path d="M148 45l5 5-5 5" class="ha-arrow"/>` +
    `<path d="M153 70H139" class="ha-arrow ha-flow ha-flow-rev"/><path d="M144 65l-5 5 5 5" class="ha-arrow"/>` +
    topic(188, 60, 'Reise', '', { root: true }) +
    `<g class="ha-c4"><path d="M218 60C228 60 228 34 232 34" class="ha-edge"/>${topic(252, 34, 'Ziel')}</g>` +
    `<g class="ha-c2"><path d="M218 60C222 60 222 86 225 86" class="ha-edge"/>${topic(250, 86, 'Budget')}</g>`,

  zoom: () =>
    `<rect x="14" y="12" width="162" height="96" rx="11" class="ha-panel ha-dots"/>` +
    `<g class="ha-zoom">${miniMap(95, 60, 1.3)}</g>` +
    `<path d="M26 34V24h10M164 34V24h-10M26 86v10h10M164 86v10h-10" class="ha-fit"/>` +
    `<g class="ha-pop"><rect x="186" y="47" width="82" height="26" rx="9" class="ha-panel"/>` +
    `<path d="M196 60h8" class="ha-ink-stroke"/><text x="227" y="60.5" class="ha-label">100 %</text><path d="M252 60h8M256 56v8" class="ha-ink-stroke"/></g>` +
    caption(227, 92, '⌘ + Scrollen', 'middle'),

  title: () =>
    `<rect x="12" y="12" width="256" height="96" rx="11" class="ha-panel ha-dots"/>` +
    `<rect x="24" y="24" width="122" height="26" rx="6" class="ha-titlesel ha-grow"/>` +
    `<text x="30" y="37.5" class="ha-title-text">${tr('Urlaubsplanung')}</text>` +
    `<rect x="144" y="27" width="1.8" height="20" class="ha-caret ha-blink"/>` +
    glyph(154, 28, 17, '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', 'ha-glyph ha-acc-stroke') +
    `<g opacity=".45">${miniMap(196, 78, 0.95)}</g>` +
    key(24, 74, '↵') +
    caption(50, 87, 'übernehmen'),

  crumbs: () =>
    `<g class="ha-pop"><rect x="14" y="10" width="118" height="22" rx="11" class="ha-panel"/><text x="26" y="21.5" class="ha-mini ha-start ha-ink">${tr('Urlaub')}  ›  <tspan class="ha-bold">${tr('Budget')}</tspan></text></g>` +
    `<rect x="32" y="66" width="62" height="24" rx="9" class="ha-node ha-stack-card" transform="translate(6 -6)"/>` +
    `<rect x="32" y="66" width="62" height="24" rx="9" class="ha-node ha-stack-card" transform="translate(3 -3)"/>` +
    topic(63, 78, 'Budget', 'ha-c2', { w: 62, h: 24 }) +
    `<circle cx="96" cy="64" r="8" class="ha-count-bg"/><text x="96" y="64.5" class="ha-count-text">4</text>` +
    `<path d="M112 78H140" class="ha-arrow ha-draw" pathLength="1"/><path d="M134 72l7 6-7 6" class="ha-arrow ha-pop" style="animation-delay:.4s"/>` +
    `<g class="ha-zoom-in">` +
    topic(196, 70, 'Budget', 'ha-c2', { root: true }) +
    `<g class="ha-c2"><path d="M226 70C240 70 240 46 248 46" class="ha-edge"/><path d="M226 70C240 70 240 94 248 94" class="ha-edge"/><rect x="248" y="40" width="22" height="12" rx="5" class="ha-node"/><rect x="248" y="88" width="22" height="12" rx="5" class="ha-node"/></g>` +
    `</g>`,

  elbar: () =>
    topic(118, 82, 'Lissabon', 'ha-c3', { w: 84, h: 24, sel: true }) +
    `<g class="ha-pop" style="animation-delay:.2s"><rect x="112" y="28" width="132" height="30" rx="10" class="ha-panel"/>` +
    `<circle cx="130" cy="43" r="6.5" style="fill:#30a46c"/>` +
    glyph(144, 34, 18, '<rect x="3.5" y="3.5" width="17" height="6" rx="2"/><path d="M8.5 14.5h12M8.5 18.5h8"/>') +
    glyph(170, 34, 18, '<rect x="2.5" y="14.5" width="6.5" height="6" rx="1.6"/><rect x="15" y="3.5" width="6.5" height="6" rx="1.6"/><path d="M9 17.5c4.6 0 8-2.4 9.2-6.6"/>') +
    glyph(196, 34, 18, '<path d="M11.5 3.5h7.5a1.5 1.5 0 0 1 1.5 1.5v6l-3 3h-6a1.5 1.5 0 0 1-1.5-1.5V5a1.5 1.5 0 0 1 1.5-1.5z"/><rect x="2.5" y="15" width="7.5" height="5.5" rx="1.6"/>') +
    glyph(220, 34, 18, '<rect x="3.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M8.5 5.5v-.5a1.5 1.5 0 0 1 1.5-1.5h9a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-.5"/>') +
    `</g>` +
    cursor(104, 86, 'ha-tap') +
    ring(100, 82, 'ha-click') +
    caption(20, 30, 'Thema anklicken'),

  formatbar: () =>
    `<g class="ha-pop"><rect x="70" y="16" width="140" height="30" rx="9" class="ha-panel"/>` +
    ['B', 'I', 'S', '==', '&lt;/&gt;', '🔗']
      .map((s, i) => `<text x="${86 + i * 22}" y="31.5" class="ha-fb ${['ha-bold', 'ha-italic', 'ha-strike', '', '', ''][i]}${i === 0 ? ' ha-fb-on' : ''}">${s}</text>`)
      .join('') +
    `</g>` +
    `<rect x="50" y="60" width="180" height="34" rx="12" class="ha-node ha-root ha-editing"/>` +
    `<rect x="82" y="68" width="57" height="18" rx="3" class="ha-selection ha-grow"/>` +
    `<text x="64" y="77.5" class="ha-label ha-start">${tr('Ein')} <tspan class="ha-bold">${tr('wichtiger')}</tspan> ${tr('Gedanke')}</text>` +
    `<rect x="184" y="69" width="1.6" height="16" class="ha-caret ha-blink"/>`,

  canvas: () =>
    `<g class="ha-mouse"><rect x="26" y="18" width="52" height="84" rx="26" class="ha-mouse-body"/><path d="M52 18v30M26 48h52" class="ha-mouse-line"/><path d="M27 46V44a25 25 0 0 1 24-25.9V46z" class="ha-mouse-btn"/><rect x="49.5" y="27" width="5" height="12" rx="2.5" class="ha-mouse-wheel"/></g>` +
    `<rect x="104" y="12" width="164" height="96" rx="11" class="ha-panel ha-dots"/>` +
    topic(160, 60, 'Projekt', '', { root: true }) +
    `<g class="ha-pop" style="animation-delay:.5s">${topic(222, 88, 'Neu', 'ha-c5', { w: 40 })}</g>` +
    cursor(222, 88, 'ha-tap') +
    ring(222, 88, 'ha-click') +
    ring(222, 88, 'ha-click ha-click-2') +
    caption(186, 28, 'Doppelklick = neues Thema', 'middle'),

  help: () =>
    `<rect x="18" y="38" width="244" height="40" rx="12" class="ha-panel"/>` +
    [0, 1, 2, 3, 4, 5]
      .map((i) => {
        const x = 32 + i * 38;
        return `<rect x="${x}" y="48" width="22" height="20" rx="6" class="ha-tbbtn"/><g class="ha-pop" style="animation-delay:${0.08 * i}s"><circle cx="${x + 22}" cy="46" r="6" class="ha-ibadge"/><path d="M${x + 22} 45v4" class="ha-ibadge-i"/><circle cx="${x + 22}" cy="42.8" r=".9" class="ha-ibadge-dot"/></g>`;
      })
      .join('') +
    cursor(134, 50, 'ha-hover') +
    `<g class="ha-pop" style="animation-delay:.7s"><path d="M130 84l6-6 6 6z" class="ha-panel-tip"/><rect x="88" y="84" width="104" height="30" rx="8" class="ha-panel"/>${bars(98, 92, [70, 52], 9)}</g>`,

  // Sprachumschalter: die Markierung wandert zwischen DE und EN, die Beschriftungen wechseln mit
  lang: () =>
    `<g class="ha-pop"><rect x="18" y="44" width="88" height="32" rx="11" class="ha-panel"/>` +
    `<rect x="22" y="48" width="40" height="24" rx="8" class="ha-lang-pill"/>` +
    `<text x="42" y="60.5" class="ha-label">DE</text><text x="84" y="60.5" class="ha-label">EN</text></g>` +
    `<path d="M114 60H136" class="ha-arrow"/><path d="M131 55l5 5-5 5" class="ha-arrow"/>` +
    [
      [30, 'Unterthema', 'Subtopic', 'ha-c3'],
      [60, 'Querverbindung', 'Cross-link', 'ha-c4'],
      [90, 'Rückgängig', 'Undo', 'ha-c1'],
    ]
      .map(
        ([y, de, en, c], i) =>
          `<g class="${c}" style="animation-delay:${0.05 * i}s"><rect x="146" y="${(y as number) - 11}" width="118" height="22" rx="8" class="ha-node"/>` +
          `<text x="205" y="${(y as number) + 0.5}" class="ha-label ha-lang-a">${de}</text><text x="205" y="${(y as number) + 0.5}" class="ha-label ha-lang-b">${en}</text></g>`,
      )
      .join(''),
};

/** Hilfetext in der aktuellen Sprache. */
export function helpEntry(key: string): HelpEntry | undefined {
  const de = HELP[key];
  if (!de || getLang() === 'de') return de;
  return { ...de, ...HELP_EN[key] };
}

/** Grafik einer Hilfekarte als SVG-Text (in der aktuellen Sprache). */
export function helpArt(name: string): string {
  return art(name);
}

/** Namen aller Grafiken (für Tests). */
export const HELP_ART_NAMES = (): string[] => Object.keys(ART);

function art(name: string): string {
  const body = ART[name]?.() ?? '';
  return `<svg viewBox="0 0 280 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="ha">${body}</svg>`;
}

// ───────────────────────── Ebene mit Info-Symbolen ─────────────────────────

/** Info-Symbole an oder aus (Vorgabe: an); gilt für alle Mindmaps */
let helpOn = true;
/** Speichert die Einstellung dauerhaft (vom Plugin bzw. der Demo gesetzt) */
let saveHelp: ((on: boolean) => void) | null = null;

export interface HelpStorage {
  /** Zustand beim Start, z. B. aus den Plugin-Einstellungen; fehlt = an */
  initial?: boolean;
  /** wird bei jedem Ein- und Ausschalten aufgerufen, um den Zustand zu sichern */
  save?: (on: boolean) => void;
}

/**
 * Woher der Zustand der Hilfe kommt und wohin ein Umschalten gespeichert wird.
 * Der Kern selbst merkt sich nichts; vor dem ersten Anzeigen einer Mindmap aufrufen.
 */
export function configureHelp(opts: HelpStorage): void {
  if (opts.initial !== undefined) helpOn = opts.initial;
  saveHelp = opts.save ?? null;
}

export interface HelpLayerOptions {
  /** Elemente, deren Änderungen (Größe, Position, Inhalt) die Info-Symbole verschieben */
  watch: HTMLElement[];
  /** true, solange die Info-Symbole verborgen sein sollen (z. B. bei offenem Popover) */
  suppressed?: () => boolean;
}

export class HelpLayer {
  private root: HTMLElement;
  private opts: HelpLayerOptions;
  private layer: HTMLElement;
  private card: HTMLElement;
  private dock: HTMLElement;
  private toggleBtn: HTMLButtonElement;
  private basics: HTMLButtonElement;
  private langBtn: HTMLButtonElement;
  private badges = new Map<HTMLElement, HTMLButtonElement>();
  private on: boolean;
  /** Auslöser, dessen Karte gerade sichtbar ist */
  private current: HTMLElement | null = null;
  private pinned = false;
  private showTimer = 0;
  private hideTimer = 0;
  private raf = 0;
  /** Info-Symbol des Elements unter der Maus */
  private shown: HTMLButtonElement | null = null;
  private lingerTimer = 0;
  private hoverRaf = 0;
  private lastPointer: { x: number; y: number; over: Element | null } | null = null;
  private observers: { disconnect(): void }[] = [];
  private disposers: (() => void)[] = [];

  constructor(root: HTMLElement, opts: HelpLayerOptions) {
    this.root = root;
    this.opts = opts;
    const d = root.ownerDocument;
    this.on = readSetting();

    this.layer = d.createElement('div');
    this.layer.className = 'mm-help-layer';
    this.card = d.createElement('div');
    this.card.className = 'mm-help-card';
    this.card.setAttribute('role', 'tooltip');
    this.card.id = `mm-help-${Math.random().toString(36).slice(2, 9)}`;
    this.card.hidden = true;

    // unten links, immer sichtbar: Hilfe ein/aus und „Bedienung“ (Grundlagen)
    this.dock = d.createElement('div');
    this.dock.className = 'mm-help-dock';
    this.toggleBtn = d.createElement('button');
    this.toggleBtn.type = 'button';
    this.toggleBtn.className = 'mm-help-toggle';
    this.toggleBtn.append(icon(d, 'help'));
    this.bindTrigger(this.toggleBtn, this.toggleBtn, 'help', false);
    this.toggleBtn.addEventListener('click', () => {
      this.hide();
      this.toggle();
    });
    this.basics = d.createElement('button');
    this.basics.type = 'button';
    this.basics.className = 'mm-help-basics';
    this.basics.dataset.help = 'canvas';
    this.basics.append(icon(d, 'mindmap'));
    const label = d.createElement('span');
    label.textContent = tr('Bedienung');
    this.basics.append(label);
    this.bindTrigger(this.basics, this.basics, 'canvas');
    // Sprache: DE | EN, der aktive Teil ist hervorgehoben
    this.langBtn = d.createElement('button');
    this.langBtn.type = 'button';
    this.langBtn.className = 'mm-help-lang';
    this.langBtn.setAttribute('aria-label', tr('Sprache: Deutsch oder Englisch'));
    const cur = getLang();
    for (const l of ['de', 'en'] as Lang[]) {
      const seg = d.createElement('span');
      seg.textContent = l.toUpperCase();
      seg.lang = l;
      if (l === cur) seg.className = 'is-active';
      this.langBtn.append(seg);
    }
    this.bindTrigger(this.langBtn, this.langBtn, 'lang', false);
    this.langBtn.addEventListener('click', () => {
      this.hide();
      setLang(getLang() === 'de' ? 'en' : 'de');
    });
    this.dock.append(this.toggleBtn, this.basics, this.langBtn);

    this.layer.append(this.dock, this.card);
    root.append(this.layer);

    for (const type of ['pointerdown', 'dblclick', 'wheel', 'contextmenu', 'keydown'] as const) {
      this.layer.addEventListener(type, (e) => e.stopPropagation());
    }
    this.card.addEventListener('pointerenter', () => window.clearTimeout(this.hideTimer));
    this.card.addEventListener('pointerleave', () => {
      if (!this.pinned) this.scheduleHide();
    });

    const listen = <K extends keyof DocumentEventMap>(t: Document | HTMLElement, type: K, fn: (e: DocumentEventMap[K]) => void, capture = false) => {
      t.addEventListener(type, fn as EventListener, capture);
      this.disposers.push(() => t.removeEventListener(type, fn as EventListener, capture));
    };
    // angeheftete Karte schließt bei Klick daneben und mit Esc
    listen(d, 'pointerdown', (e) => {
      const t = e.target as Node;
      if (this.current && !this.card.contains(t) && !this.current.contains(t)) this.hide();
    });
    listen(
      d,
      'keydown',
      (e) => {
        if (e.key === 'Escape' && this.current) {
          e.stopPropagation();
          e.preventDefault();
          this.hide();
        }
      },
      true,
    );

    // Info-Symbole erscheinen erst, wenn die Maus über dem zugehörigen Element ist
    // in der Capture-Phase, weil die Fläche Zeigerereignisse beim Ziehen nicht weiterreicht
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      this.lastPointer = { x: e.clientX, y: e.clientY, over: e.target as Element | null };
      if (!this.hoverRaf) this.hoverRaf = window.requestAnimationFrame(() => {
        this.hoverRaf = 0;
        this.track();
      });
    };
    listen(d, 'pointermove', onPointer, true);
    listen(d, 'pointerdown', onPointer, true);
    listen(root, 'pointerleave', () => {
      this.lastPointer = null;
      this.track();
    });

    const schedule = () => this.schedule();
    const mo = new MutationObserver(schedule);
    for (const el of opts.watch) {
      mo.observe(el, { attributes: true, attributeFilter: ['style', 'hidden', 'class', 'disabled'], childList: true, subtree: true, characterData: true });
      listen(el, 'scroll', schedule);
    }
    mo.observe(root, { attributes: true, attributeFilter: ['class'], childList: true });
    const ro = new ResizeObserver(schedule);
    ro.observe(root);
    this.observers.push(mo, ro);

    this.apply();
  }

  get enabled(): boolean {
    return this.on;
  }

  toggle(): void {
    this.setEnabled(!this.on);
  }

  setEnabled(on: boolean): void {
    this.on = on;
    writeSetting(on);
    this.apply(on);
  }

  /** Lage der Info-Symbole im nächsten Frame neu berechnen. */
  schedule(): void {
    if (this.raf || !this.on) return;
    this.raf = window.requestAnimationFrame(() => {
      this.raf = 0;
      this.sync();
    });
  }

  destroy(): void {
    window.cancelAnimationFrame(this.raf);
    window.cancelAnimationFrame(this.hoverRaf);
    window.clearTimeout(this.lingerTimer);
    window.clearTimeout(this.showTimer);
    window.clearTimeout(this.hideTimer);
    for (const o of this.observers) o.disconnect();
    for (const d of this.disposers) d();
    this.layer.remove();
  }

  private apply(flash = false): void {
    this.layer.classList.toggle('is-on', this.on);
    const label = this.on ? tr('Hilfe ausblenden: Info-Symbole verbergen') : tr('Hilfe einblenden: Info-Symbole an allen Bedienelementen');
    this.toggleBtn.setAttribute('aria-label', label);
    this.toggleBtn.setAttribute('aria-pressed', String(this.on));
    if (!this.on) {
      this.hide();
      for (const b of this.badges.values()) b.remove();
      this.badges.clear();
      this.shown = null;
      return;
    }
    this.sync();
    if (!flash) return;
    // beim Einschalten zeigen alle Symbole kurz, wo es Hilfe gibt
    this.layer.classList.remove('is-entering');
    void this.layer.offsetWidth;
    this.layer.classList.add('is-entering');
    window.setTimeout(() => this.layer.classList.remove('is-entering'), 1700 + this.badges.size * 18 + 100);
  }

  /** Das Info-Symbol des kleinsten Elements unter der Maus zeigen. */
  private track(): void {
    const p = this.lastPointer;
    let best: HTMLButtonElement | null = null;
    if (p && this.on) {
      const over = p.over?.closest?.('.mm-help-badge');
      if (over instanceof HTMLButtonElement && over.classList.contains('is-shown')) best = over;
      else {
        let area = Infinity;
        for (const [el, b] of this.badges) {
          const r = el.getBoundingClientRect();
          // die Fläche reicht bis zum Symbol, das über die rechte obere Ecke ragt
          if (p.x < r.left || p.x > r.right + 10 || p.y < r.top - 9 || p.y > r.bottom) continue;
          const a = r.width * r.height;
          if (a < area) {
            area = a;
            best = b;
          }
        }
      }
    }
    if (best === this.shown) {
      window.clearTimeout(this.lingerTimer);
      return;
    }
    const prev = this.shown;
    if (best) {
      window.clearTimeout(this.lingerTimer);
      prev?.classList.remove('is-shown');
      best.classList.add('is-shown');
      this.shown = best;
      return;
    }
    // kurz stehen lassen, damit man das Symbol mit der Maus erreicht
    if (!prev) return;
    window.clearTimeout(this.lingerTimer);
    this.lingerTimer = window.setTimeout(() => {
      prev.classList.remove('is-shown');
      if (this.shown === prev) this.shown = null;
    }, 450);
  }

  private sync(): void {
    if (!this.on) return;
    const suppressed = this.opts.suppressed?.() ?? false;
    this.layer.classList.toggle('is-suppressed', suppressed);
    const rr = this.root.getBoundingClientRect();
    const seen = new Set<HTMLElement>();
    let order = 0;
    for (const el of this.root.querySelectorAll<HTMLElement>('[data-help]')) {
      if (this.layer.contains(el)) continue;
      const key = el.dataset.help!;
      if (!HELP[key] || !el.offsetParent) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      // in der waagrecht scrollbaren Werkzeugleiste: nur sichtbare Knöpfe
      const clip = el.closest<HTMLElement>('.mm-toolbar');
      if (clip && clip !== el) {
        const c = clip.getBoundingClientRect();
        if (r.right - 4 > c.right || r.left < c.left) continue;
      }
      seen.add(el);
      let b = this.badges.get(el);
      if (!b) {
        b = this.makeBadge(el, key);
        b.style.setProperty('--i', String(order));
        this.badges.set(el, b);
        this.layer.append(b);
      }
      order++;
      b.style.left = `${Math.round(r.right - rr.left - 9)}px`;
      b.style.top = `${Math.round(r.top - rr.top - 6)}px`;
    }
    for (const [el, b] of this.badges) {
      if (seen.has(el)) continue;
      if (this.current === b) this.hide();
      if (this.shown === b) this.shown = null;
      b.remove();
      this.badges.delete(el);
    }
    if (this.current && !suppressed) this.place(this.current, this.anchorOf(this.current));
    else if (this.current) this.hide();
  }

  private makeBadge(target: HTMLElement, key: string): HTMLButtonElement {
    const d = this.root.ownerDocument;
    const b = d.createElement('button');
    b.type = 'button';
    b.className = 'mm-help-badge';
    b.tabIndex = -1;
    b.setAttribute('aria-label', tr('Hilfe: {0}', helpEntry(key)!.title));
    b.setAttribute('aria-describedby', this.card.id);
    b.append(...markupNodes(d, '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="4.4" r="1.25"/><path d="M8 7.3v4.6"/></svg>'));
    this.bindTrigger(b, target, key);
    return b;
  }

  private anchors = new WeakMap<HTMLElement, HTMLElement>();

  private anchorOf(trigger: HTMLElement): HTMLElement {
    return this.anchors.get(trigger) ?? trigger;
  }

  /** Darüberfahren zeigt die Karte; `pins` = ein Klick hält sie offen. */
  private bindTrigger(trigger: HTMLElement, target: HTMLElement, key: string, pins = true): void {
    this.anchors.set(trigger, target);
    trigger.dataset.helpKey = key;
    trigger.addEventListener('pointerdown', (e) => e.preventDefault()); // Fokus bleibt im Editor
    trigger.addEventListener('pointerenter', () => {
      window.clearTimeout(this.hideTimer);
      if (this.pinned && this.current !== trigger) return;
      window.clearTimeout(this.showTimer);
      const delay = this.current ? 0 : 110;
      this.showTimer = window.setTimeout(() => this.show(trigger), delay);
    });
    trigger.addEventListener('pointerleave', () => {
      window.clearTimeout(this.showTimer);
      if (!this.pinned) this.scheduleHide();
    });
    if (!pins) return;
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (this.pinned && this.current === trigger) return this.hide();
      this.show(trigger);
      this.pinned = true;
      this.card.classList.add('is-pinned');
    });
  }

  private scheduleHide(): void {
    window.clearTimeout(this.hideTimer);
    this.hideTimer = window.setTimeout(() => this.hide(), 180);
  }

  private show(trigger: HTMLElement): void {
    if (!trigger.isConnected) return;
    const key = trigger.dataset.helpKey!;
    if (!HELP[key]) return;
    const target = this.anchorOf(trigger);
    if (this.current !== trigger) {
      this.current?.classList.remove('is-open');
      this.pinned = false;
      this.card.classList.remove('is-pinned');
      fillHelpCard(this.card, key, (target as HTMLButtonElement).disabled === true);
    }
    this.current = trigger;
    trigger.classList.add('is-open');
    this.card.hidden = false;
    this.place(trigger, target);
    // erst nach dem Platzieren einblenden, damit die Animation von der richtigen Stelle startet
    window.requestAnimationFrame(() => this.card.classList.add('is-visible'));
  }

  private hide(): void {
    window.clearTimeout(this.showTimer);
    window.clearTimeout(this.hideTimer);
    this.current?.classList.remove('is-open');
    this.current = null;
    this.pinned = false;
    this.card.classList.remove('is-visible', 'is-pinned');
    this.card.hidden = true;
  }

  private place(trigger: HTMLElement, target: HTMLElement): void {
    const c = this.card;
    const rr = this.root.getBoundingClientRect();
    const b = trigger.getBoundingClientRect();
    // Element und Info-Symbol zusammen freihalten (das Symbol ragt über die Ecke hinaus)
    const tr = target.getBoundingClientRect();
    const t = { top: Math.min(tr.top, b.top), bottom: Math.max(tr.bottom, b.bottom) };
    const w = c.offsetWidth;
    const h = c.offsetHeight;
    const gap = 12;
    const spaceBelow = rr.bottom - t.bottom;
    const below = spaceBelow >= h + gap + 8 || spaceBelow > t.top - rr.top;
    const ax = b.left + b.width / 2 - rr.left;
    const x = Math.min(Math.max(ax - w / 2, 8), rr.width - w - 8);
    let y = below ? t.bottom - rr.top + gap : t.top - rr.top - h - gap;
    y = Math.min(Math.max(y, 8), Math.max(8, rr.height - h - 8));
    c.style.left = `${Math.round(x)}px`;
    c.style.top = `${Math.round(y)}px`;
    c.classList.toggle('is-below', below);
    c.classList.toggle('is-above', !below);
    c.style.setProperty('--arrow-x', `${Math.round(Math.min(Math.max(ax - x, 18), w - 18))}px`);
    c.style.transformOrigin = `${Math.round(ax - x)}px ${below ? 0 : h}px`;
  }
}

/** Inhalt einer Hilfekarte aufbauen (auch für Handbuch und Vorschau nutzbar). */
export function fillHelpCard(c: HTMLElement, key: string, disabled = false): void {
  const entry = helpEntry(key);
  if (!entry) return;
  const d = c.ownerDocument;
  const el = (tag: string, cls: string, text?: string) => {
    const e = d.createElement(tag);
    e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };
  c.textContent = '';
  const artEl = el('div', 'mm-help-art');
  // feste, eigene SVG-Zeichenketten – kein Fremdinhalt
  artEl.append(...markupNodes(d, art(entry.art)));
  const body = el('div', 'mm-help-body');
  body.append(el('div', 'mm-help-kicker', entry.kicker));
  const title = el('div', 'mm-help-title');
  const chip = el('span', 'mm-help-ico');
  chip.append(icon(d, entry.icon ?? key));
  title.append(chip, el('span', '', entry.title));
  body.append(title, el('p', 'mm-help-text', entry.text));
  if (entry.steps?.length) {
    const ol = el('ol', 'mm-help-steps');
    for (const s of entry.steps) ol.append(el('li', '', s));
    body.append(ol);
  }
  if (entry.keys?.length) {
    const k = el('div', 'mm-help-keys');
    for (const [keys, what] of entry.keys) {
      const kb = el('span', 'mm-help-kbd');
      for (const part of keys.split(' / ')) {
        if (kb.childElementCount) kb.append(el('span', 'mm-help-or', '/'));
        kb.append(el('kbd', '', part));
      }
      k.append(kb, el('span', 'mm-help-what', what));
    }
    body.append(k);
  }
  if (entry.needs && disabled) {
    const n = el('div', 'mm-help-needs');
    n.append(el('b', '', tr('Gerade ausgegraut:')), d.createTextNode(' ' + tr('braucht {0}.', entry.needs)));
    body.append(n);
  }
  c.append(el('div', 'mm-help-arrow'), artEl, body);
}

function readSetting(): boolean {
  return helpOn;
}

function writeSetting(on: boolean): void {
  helpOn = on;
  saveHelp?.(on);
}
