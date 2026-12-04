// Seite für Bildschirmfotos der Anleitung (headless Chrome).
// shot.html?theme=classic&action=gallery&select=Budget&title=Urlaubsplanung
import { MindMapEditor } from '../../src/core/editor.ts';
import { setLang, tr } from '../../src/core/i18n.ts';

const params = new URLSearchParams(location.search);
const theme = params.get('theme') ?? 'classic';
const extra = params.get('settings') ?? '';
// texts=1: eine Textbox für Bemerkungen rechts oben
const TEXTS =
  '"texts": [{ "text": "# Bemerkung\\n**Budget** bis Ende März klären.\\n\\n- Angebote ==vergleichen==\\n- [ ] Rückruf Reisebüro", ' +
  '"x": 330, "y": -330, "w": 240 }]';
// texts=2: eine an „Budget“ angeheftete Bemerkung
const ANCHORED =
  '"texts": [{ "text": "Preise **ab Mai** prüfen", "x": 200, "y": 70, "w": 170, "at": "Urlaubsplanung / Budget" }]';
const texts = params.get('texts') === '1' ? TEXTS : params.get('texts') === '2' ? ANCHORED : '';
// learn=1: Begriff :: Erklärung und Querverbindungen · groups=1: Umrandung „Favoriten“
const learn = params.get('learn') === '1';
const groups = params.get('groups') === '1';
const GROUPS = '"groups": [{ "tag": "Favoriten", "col": "#E5484D" }]';
const fav = groups ? ' #Favoriten' : '';

// Englische Mindmap für die Bilder der README: zeigt Erklärungen, Querverbindung, Umrandung und Bemerkung
const TRIP_EN = `---
mindmap-plugin: basic
---

# Trip Planning

## Destinations
- Portugal
\t- Lisbon #Favorites
\t- Algarve
- [[Norway]]
- Croatia :: Adriatic coast with more than 1,000 islands #Favorites
\t:: Euro since 2023
\t:: Capital: Zagreb

## Budget
- Flights **≈ €600**
- Accommodation
\t→ preferably in: Lisbon
- Rental car
\t→ needed for: Algarve

## Packing list
- [x] Passport
- [ ] Chargers
- [ ] Sunscreen

## Schedule
1. Request time off
2. Book flights
3. Book hotel

## Ideas
Booking early pays off.

- Try a ==surf course==
- Photo book #travel

%% mindmap:settings
\`\`\`json
{
  "groups": [{ "tag": "Favorites", "col": "#E5484D" }],
  "texts": [{ "text": "# Note\\n**Budget** to be settled by March.\\n\\n- ==Compare== offers\\n- [ ] Call the travel agency", "x": 330, "y": -330, "w": 240 }]
}
\`\`\`
%%
`;

const BASE = `---
mindmap-plugin: basic
---

# Urlaubsplanung

## Reiseziel
- Portugal
\t- Lissabon
\t- Algarve
- [[Norwegen]]${fav}
- Kroatien${learn ? ' :: Adria-Küste mit über 1000 Inseln' : ''}${fav}${learn ? '\n\t:: Euro seit 2023\n\t:: Hauptstadt Zagreb' : ''}

## Budget
- Flüge **≈ 600 €**
- Unterkunft${learn ? '\n\t→ am liebsten in: Lissabon' : ''}
- Mietwagen${learn ? '\n\t→ nötig für: Algarve' : ''}

## Packliste
- [x] Reisepass
- [ ] Ladegeräte
- [ ] Sonnencreme

## Termine
1. Urlaub einreichen
2. Flüge buchen
3. Hotel buchen

## Ideen
Früh buchen lohnt sich.

- Surfkurs ==ausprobieren==
- Fotobuch #reise

%% mindmap:settings
\`\`\`json
{ "theme": "${theme}"${extra ? ', ' + extra : ''}${texts ? ', ' + texts : ''}${groups ? ', ' + GROUPS : ''} }
\`\`\`
%%
`;

// Sprache der Oberfläche: Deutsch, außer lang=en (headless Chrome meldet sonst Englisch)
setLang(params.get('lang') === 'en' ? 'en' : 'de');

// Fotos ohne Einblend-Übergang der Hilfekarte (headless Chrome fotografiert sonst mitten im Einblenden)
const still = document.createElement('style');
still.textContent = '.mm-help-card { transition: none !important; }';
document.head.append(still);

// Info-Symbole der Hilfe nur auf Wunsch (help=1), damit die übrigen Bilder gleich bleiben
try {
  localStorage.setItem('mindmap-notes-help', params.get('help') === '1' ? 'on' : 'off');
} catch {
  // ohne Speicher bleibt die Voreinstellung
}

const md =
  params.get('md') === 'empty'
    ? '---\nmindmap-plugin: basic\n---\n\n# Mindmap\n'
    : params.get('md') === 'trip-en'
      ? TRIP_EN // englische Mindmap für die README
      : BASE;
const host = document.getElementById('map') as HTMLElement;
if (params.get('h')) host.style.height = `${params.get('h')}px`;
const title = params.get('title') ?? 'Urlaubsplanung';
const editor = new MindMapEditor(
  host,
  {
    onChange: () => {},
    title: () => title,
    rename: () => {},
    switchToMarkdown: params.get('md-button') === '0' ? undefined : () => {},
    savePalettes: () => {},
  },
  {
    defaultTheme: theme,
    defaultLayout: 'horizontal',
    // zwei gespeicherte Vorlagen für das Bild des Paletten-Managers
    palettes: [
      { id: 'p1', name: 'Meeresbrise', colors: ['#1F9FB2', '#3B82C4', '#5B5BD6', '#3BA55D', '#7FB3D5'], opacity: 100 },
      { id: 'p2', name: 'Herbst', colors: ['#C2562F', '#E2B13C', '#8A5A2B', '#B3412E'], opacity: 40 },
    ],
  },
);
editor.load(md, true);
(window as unknown as { editor: MindMapEditor }).editor = editor;

const nodeId = (text: string) =>
  [...document.querySelectorAll<HTMLElement>('.mm-node')].find((n) => n.textContent?.trim().startsWith(text))?.dataset.id;
const tipButton = (tip: string) => document.querySelector<HTMLElement>(`[data-tip^="${tip}"]`);
const textBoxId = () => document.querySelector<HTMLElement>('.mm-textbox')?.dataset.id;

setTimeout(() => {
  const sel = params.get('select');
  if (sel) {
    const id = sel === 'textbox' ? textBoxId() : nodeId(sel);
    if (id) editor.select(id);
  }
  switch (params.get('action')) {
    case 'gallery':
      document.querySelector<HTMLElement>('.mm-tb-theme')?.click();
      break;
    case 'color':
      tipButton('Farbe')?.click();
      break;
    case 'export':
      tipButton('Exportieren')?.click();
      break;
    case 'note':
      tipButton('Notiz')?.click();
      break;
    case 'format':
      tipButton('Textformat')?.click();
      break;
    case 'textedit': {
      // Textbox bearbeiten, ein Wort markiert: Formatleiste erscheint darüber
      const id = textBoxId();
      if (!id) break;
      editor.startEdit(id);
      const ta = document.querySelector<HTMLTextAreaElement>('.mm-editor');
      const word = params.get('word') ?? 'Budget';
      const i = ta?.value.indexOf(word) ?? -1;
      if (ta && i >= 0) ta.setSelectionRange(i, i + word.length);
      break;
    }
    case 'nodeedit': {
      const id = nodeId(params.get('edit') ?? 'Unterkunft');
      if (!id) break;
      editor.startEdit(id, { selectAll: true });
      break;
    }
    case 'outline':
      tipButton('Gliederung')?.click();
      break;
    case 'focus':
      tipButton('Autofokus')?.click();
      break;
    case 'edit': {
      const id = nodeId(params.get('edit') ?? 'Unterkunft');
      if (id) editor.startEdit(id, { caret: Number(params.get('caret') ?? 4) });
      break;
    }
    case 'style': {
      // Rechtsklick auf das gewählte Thema: Farbe & Deckkraft
      const id = editor['selected'] as string | null;
      const el = id ? document.querySelector<HTMLElement>(`.mm-node[data-id="${id}"]`) : null;
      el?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
      break;
    }
    case 'palette':
      tipButton('Farbpalette')?.click();
      break;
    case 'card': {
      const id = nodeId(params.get('card') ?? 'Kroatien');
      if (id) (editor as unknown as { showExplainCard(id: string): void }).showExplainCard(id);
      break;
    }
    case 'explain-all':
      tipButton(tr('Erklärungen zeigen'))?.click();
      break;
    case 'relation': {
      const rel = (editor as unknown as { doc: { relations: { id: string; label: string }[] } }).doc.relations.find(
        (r) => r.label === (params.get('rel') ?? 'nötig für'),
      );
      if (rel) editor.select(rel.id);
      break;
    }
    case 'multi': {
      const ids = (params.get('multi') ?? '').split(',').map((t) => nodeId(t)).filter((x): x is string => !!x);
      if (ids[0]) editor.select(ids[0]);
      for (const id of ids.slice(1)) (editor as unknown as { toggleSelect(id: string): void }).toggleSelect(id);
      break;
    }
    case 'group': {
      const g = (editor as unknown as { doc: { groups: { id: string }[] } }).doc.groups[0];
      if (g) editor.select(g.id);
      break;
    }
    case 'helpcard': {
      // Hilfekarte zu einem Bedienelement öffnen (wie beim Darüberfahren)
      const key = params.get('key') ?? 'child';
      const trigger =
        key === 'canvas'
          ? document.querySelector<HTMLElement>('.mm-help-basics')
          : key === 'lang'
            ? document.querySelector<HTMLElement>('.mm-help-lang')
            : document.querySelector<HTMLElement>(`.mm-help-badge[data-help-key="${key}"]`);
      // wie mit der Maus über dem Element: das Info-Symbol ist sichtbar
      trigger?.classList.add('is-shown');
      trigger?.dispatchEvent(new PointerEvent('pointerenter'));
      // Sprachgrafik fest im Zustand „EN“ zeigen, damit Markierung und Beschriftung zusammenpassen
      if (key === 'lang') {
        const en = document.createElement('style');
        en.textContent =
          '.ha-lang-pill { animation: none !important; transform: translateX(42px); }' +
          '.ha-lang-a { animation: none !important; opacity: 0 !important; }' +
          '.ha-lang-b { animation: none !important; opacity: 1 !important; }';
        document.head.append(en);
      }
      break;
    }
    case 'tip': {
      const b = tipButton(params.get('tip') ?? 'Unterthema');
      if (b) b.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
      break;
    }
  }
  if (params.get('zoom')) editor.setZoom(Number(params.get('zoom')));
  // headless Chrome zeichnet nur den echten Sichtbereich: Zoom-Leiste dort hineinholen
  const dock = document.querySelector<HTMLElement>('.mm-zoom-dock');
  const h = Number(params.get('h'));
  if (dock && h > innerHeight) dock.style.bottom = `${14 + h - innerHeight}px`;
  const helpDock = document.querySelector<HTMLElement>('.mm-help-dock');
  if (helpDock && h > innerHeight) helpDock.style.bottom = `${14 + h - innerHeight}px`;
  document.title = `inner=${innerHeight}`;
}, 150);
