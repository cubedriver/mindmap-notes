// Englische Hilfetexte. Gleiche Schlüssel und gleiche Anzahl Schritte/Tasten wie HELP in help.ts
// (ein Test prüft das). Grafik und Symbol kommen aus dem deutschen Eintrag.

export interface HelpText {
  kicker: string;
  title: string;
  text: string;
  steps?: string[];
  keys?: [string, string][];
  needs?: string;
}

const ADD = 'Toolbar · Add';
const LOOK = 'Toolbar · Style';
const TOPIC = 'Toolbar · Topic';
const HIST = 'Toolbar · History';
const VIEW = 'Toolbar · View & style';
const BAR = 'Toolbar';
const NODE = 'a selected topic';

export const HELP_EN: Record<string, HelpText> = {
  child: {
    kicker: ADD,
    title: 'Add subtopic',
    text: 'Adds a new topic below the selected topic. With nothing selected, a new main topic is created.',
    steps: ['Click a topic', 'Press Tab and start typing', 'Enter finishes, Tab adds the next subtopic right away'],
    keys: [['Tab', 'subtopic'], ['⇧ Tab', 'jump to parent topic']],
  },
  sibling: {
    kicker: ADD,
    title: 'Add sibling topic',
    text: 'Adds a topic on the same level right below the selected one. That is how lists grow inside a branch.',
    keys: [['↵', 'sibling after'], ['⇧ ↵', 'sibling before'], ['⌘ ↑ / ⌘ ↓', 'change order']],
    needs: NODE,
  },
  textbox: {
    kicker: ADD,
    title: 'Text box for notes',
    text: 'A free note on the canvas, independent of the topics. Multi-line, with bullet lists, subheadings and checkboxes.',
    steps: ['Drag to move the box, the right edge changes its width', 'The pin in the bar attaches it to a topic'],
    keys: [['⇧ Double-click', 'text box on the canvas'], ['⌘ ↵ / Esc', 'finish writing']],
  },
  palette: {
    kicker: LOOK,
    title: 'Color & opacity',
    text: 'Custom border and background color for topics, text boxes and outlines. On topics the border also colors the line and subtopics.',
    steps: ['Colored dot = custom color', 'Slider = opacity of this element only', '“Default” = back to the mind map’s setting'],
    keys: [['Right-click', 'opens the same on the element']],
    needs: 'a selected element',
  },
  format: {
    kicker: LOOK,
    title: 'Text format',
    text: 'Font size, text color and emphasis for topics and text boxes. For text boxes also alignment and look (sticky note, frame, plain text).',
    keys: [['⌘ B', 'bold'], ['⌘ I', 'italic'], ['⇧ ⌘ H', 'highlight'], ['⌘ K', 'link']],
    needs: 'a selected topic or text box',
  },
  group: {
    kicker: LOOK,
    title: 'Outline',
    text: 'Groups related elements in a dashed frame with a title. In Markdown the title becomes a tag on every topic.',
    steps: ['Select several elements: ⇧ click or ⇧ drag', 'Press ⌘ G and type a title'],
    keys: [['⌘ G', 'outline'], ['⇧ ⌘ G', 'remove outline']],
    needs: 'a selected element',
  },
  check: {
    kicker: TOPIC,
    title: 'Checkbox on/off',
    text: 'Turns the selected topic into a task with a checkbox; a second click removes it. In Markdown it reads - [ ] or - [x].',
    keys: [['⌘ ↵', 'toggle done'], ['Click on ☐', 'toggle done']],
    needs: NODE,
  },
  note: {
    kicker: TOPIC,
    title: 'Note on the topic',
    text: 'Longer text about the topic. In the mind map a small icon shows that a note exists; in Markdown it is plain text below the topic.',
    needs: NODE,
  },
  explain: {
    kicker: TOPIC,
    title: 'Explain a term',
    text: 'Turns a topic into a flash card: the mind map shows the term, the explanation appears on hover or when expanded.',
    steps: ['Type “term :: explanation” in the topic', '⇧ ↵ adds another bullet point', 'Click the icon on the topic to expand the explanation'],
    needs: NODE,
  },
  relation: {
    kicker: TOPIC,
    title: 'Cross-link',
    text: 'A labeled arrow between any two topics, even across branches. In Markdown: → label: target.',
    steps: ['Select the start topic, press the button', 'Click the target topic (Esc cancels)', 'Type a label, e.g. “causes”'],
    needs: NODE,
  },
  collapse: {
    kicker: TOPIC,
    title: 'Collapse and expand a branch',
    text: 'Hides the subtopics so large mind maps stay clear. A circle shows how many topics are hidden.',
    keys: [['Space', 'collapse/expand']],
    needs: NODE,
  },
  trash: {
    kicker: TOPIC,
    title: 'Delete',
    text: 'Removes the selected element. For a topic all subtopics go too, for an outline only the frame.',
    keys: [['Del / ⌫', 'delete'], ['⌘ Z', 'bring back']],
    needs: 'a selected element',
  },
  undo: {
    kicker: HIST,
    title: 'Undo',
    text: 'Takes back the last step: text, moving, colors, deleting. Every step is also saved to the Markdown right away.',
    keys: [['⌘ Z', 'undo'], ['⇧ ⌘ Z', 'redo']],
    needs: 'a previous step',
  },
  redo: {
    kicker: HIST,
    title: 'Redo',
    text: 'Restores a step you took back. After a new change there is nothing left to redo.',
    keys: [['⇧ ⌘ Z', 'redo'], ['⌘ Z', 'undo']],
    needs: 'an undone step',
  },
  theme: {
    kicker: VIEW,
    title: 'Theme',
    text: '17 themes with preview, light and dark: shapes, lines, fonts and colors in one click. “Obsidian” follows the light or dark Obsidian theme.',
  },
  swatches: {
    kicker: VIEW,
    title: 'Color palette & transparency',
    text: 'Your own branch colors on top of the theme and the opacity of all backgrounds. Palettes can be saved as presets and applied in any mind map.',
    steps: ['Click a color = change, × = remove, + = add', 'Enter a name and “Save” to create a preset', 'Click a preset to apply it'],
  },
  focus: {
    kicker: VIEW,
    title: 'Auto focus',
    text: 'Dims everything except the selected branch. Ideal for learning or presenting once the mind map grows.',
  },
  'explain-all': {
    kicker: VIEW,
    title: 'Show all explanations',
    text: 'Expands the explanations of all terms at once. When off, they only appear on hover, which is good for self-testing.',
  },
  borders: {
    kicker: VIEW,
    title: 'Frame branches',
    text: 'Puts a tinted area in its color behind each main branch, so you can see at a glance what belongs together.',
  },
  outline: {
    kicker: VIEW,
    title: 'Outline view',
    text: 'Side panel with all topics as an indented list, plus notes, cross-links and outlines. A click selects the element in the mind map.',
  },
  tidy: {
    kicker: VIEW,
    title: 'Arrange automatically',
    text: 'Resets all manually moved topics to the automatic layout: branches left and right, neatly balanced.',
    keys: [['⌘ Z', 'undoes it']],
  },
  share: {
    kicker: BAR,
    title: 'Export',
    text: 'Saves the mind map as an image next to the note. Formatting and colors are kept.',
    steps: ['PNG: to share, paste, print', 'SVG: scales without loss', 'PDF: e.g. save the PNG as PDF in Preview'],
  },
  markdown: {
    kicker: BAR,
    title: 'Edit as Markdown',
    text: 'Shows the note as plain text. Headings and lists are the topics; every change there shows up in the mind map right away.',
  },
  help: {
    kicker: BAR,
    title: 'Help',
    text: 'The question mark at the bottom left turns the info icons on or off. They appear when you hover over a control; hovering an info icon shows the explanation and a click keeps the card open.',
    keys: [['Esc', 'close card']],
  },
  zoom: {
    kicker: 'View',
    title: 'Zoom & fit',
    text: 'Zoom in and out from 15 to 300 %. Clicking the percentage sets 100 %, the arrow frame fits everything into the window.',
    keys: [['⌘ + / ⌘ −', 'zoom'], ['⌘ Scroll', 'zoom (also pinch)'], ['Scroll', 'pan the canvas']],
  },
  title: {
    kicker: 'Mind map',
    title: 'Mind map name',
    text: 'Click and type to rename the mind map. In Obsidian this renames the file and updates links in the vault.',
    keys: [['↵', 'apply'], ['Esc', 'discard']],
  },
  crumbs: {
    kicker: 'Sub-maps',
    title: 'Level path',
    text: 'You are inside a sub-map. The path shows where it sits; click a level to zoom back out.',
    keys: [['Esc', 'one level up'], ['⇧ ⌘ ↑', 'one level up'], ['⇧ ⌘ ↓', 'open sub-map']],
  },
  elbar: {
    kicker: 'At the selected element',
    title: 'Element bar',
    text: 'Appears at the selected element and only shows what fits there: color, explanation, cross-link, attach a note and outline.',
    steps: [
      'Stack icon: make the topic the core of a sub-map',
      'Text box: the pin attaches it to a topic',
      'Cross-link: label, reverse, delete',
    ],
  },
  formatbar: {
    kicker: 'While writing',
    title: 'Format bar',
    text: 'Appears above the text while you write. Make selected text bold, italic, struck through, highlighted, code or a link.',
    keys: [['⌘ B', 'bold'], ['⌘ I', 'italic'], ['⇧ ⌘ X', 'strikethrough'], ['⌘ K', 'link']],
  },
  lang: {
    kicker: BAR,
    title: 'Language',
    text: 'Switches the interface between German and English. The choice applies to all mind maps and is remembered; your content stays unchanged.',
  },
  canvas: {
    kicker: 'Basics',
    title: 'Using mouse and keyboard',
    text: 'Everything important at a glance. Every change is saved right away as plain Markdown.',
    keys: [
      ['Double-click', 'new main topic'],
      ['⇧ Double-click', 'text box'],
      ['Click into topic', 'edit text'],
      ['Drag topic', 'move, onto a topic = re-parent'],
      ['⇧ Click / ⇧ Drag', 'select several'],
      ['Right-click', 'color & opacity'],
      ['Arrow keys', 'move between topics'],
      ['⌘ C / ⌘ V', 'branches as Markdown list'],
    ],
  },
};
