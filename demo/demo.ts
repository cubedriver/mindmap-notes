// Browser-Demo: links Markdown, rechts Mindmap – beide Richtungen live.
import { MindMapEditor } from '../src/core/editor.ts';
import { cleanTemplates, type PaletteTemplate } from '../src/core/themes.ts';
import { configureLanguage } from '../src/core/i18n.ts';
import { configureHelp } from '../src/core/help.ts';

// Sprache und Hilfe merkt sich die Demo im Browser (das Plugin nutzt dafür seine Einstellungen)
const LANG_KEY = 'mindmap-notes-lang';
const HELP_KEY = 'mindmap-notes-help';
function readKey(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeKey(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ohne Speicher gilt die Wahl nur bis zum Schließen
  }
}
const storedLang = readKey(LANG_KEY);
configureLanguage({
  initial: storedLang === 'de' || storedLang === 'en' ? storedLang : undefined,
  save: (l) => writeKey(LANG_KEY, l),
});
configureHelp({ initial: readKey(HELP_KEY) !== 'off', save: (on) => writeKey(HELP_KEY, on ? 'on' : 'off') });

const PALETTE_KEY = 'mindmap-notes-demo-palettes';
function loadPalettes(): PaletteTemplate[] {
  try {
    return cleanTemplates(JSON.parse(localStorage.getItem(PALETTE_KEY) ?? '[]'));
  } catch {
    return [];
  }
}

const SAMPLE = `---
mindmap-plugin: basic
---

# Urlaubsplanung

## Reiseziel
- Portugal
\t- Lissabon
\t- Algarve
- [[Norwegen]]
- Kroatien :: Adria-Küste mit über 1000 Inseln
	:: Euro seit 2023

## Budget
- Flüge **≈ 600 €**
- Unterkunft
- Mietwagen
	→ nötig für: Algarve

## Packliste
- [x] Reisepass
- [ ] Ladegeräte
- [ ] Sonnencreme

## Termine
1. Urlaub einreichen
2. Flüge buchen
3. Hotel buchen

## Ideen
Notizen zur Reise: früh buchen lohnt sich.

- Surfkurs ==ausprobieren==
- Fotobuch #reise

%% mindmap:settings
\`\`\`json
{
  "texts": [
    {
      "text": "# Bemerkung\\n**Budget** bis Ende März klären.\\n\\n- Angebote vergleichen\\n- [ ] Rückruf Reisebüro",
      "x": 300,
      "y": -310,
      "w": 230
    }
  ]
}
\`\`\`
%%
`;

let title = 'Urlaubsplanung';
const ta = document.getElementById('md') as HTMLTextAreaElement;
const host = document.getElementById('map') as HTMLElement;
ta.value = SAMPLE;

const editor = new MindMapEditor(
  host,
  {
    onChange: (md) => {
      ta.value = md;
    },
    openLink: (href, internal) => {
      if (!internal) window.open(href, '_blank');
      else alert(`Interner Link: ${href}`);
    },
    title: () => title,
    rename: (name) => {
      title = name;
      document.title = `${name} – Demo`;
    },
    notify: (msg) => console.info(msg),
    savePalettes: (list) => localStorage.setItem(PALETTE_KEY, JSON.stringify(list)),
  },
  { defaultTheme: 'classic', defaultLayout: 'horizontal', palettes: loadPalettes() },
);
editor.load(SAMPLE, true);
ta.addEventListener('input', () => editor.load(ta.value, false));
(window as unknown as { editor: MindMapEditor }).editor = editor;
