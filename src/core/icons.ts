// Eigene Symbole für die Werkzeugleiste (24×24, Linienstil). Eigene Symbole statt
// Obsidians Icon-Satz, damit Plugin und Browser-Demo gleich aussehen.

const PATHS: Record<string, string> = {
  child:
    '<rect x="2.5" y="8.5" width="8" height="7" rx="2"/><path d="M10.5 12h3"/><path d="M18 8.5v7M14.5 12h7"/>',
  sibling:
    '<rect x="5" y="3" width="11" height="6" rx="2"/><path d="M10.5 9v3"/><path d="M10.5 14v7M7 17.5h7"/>',
  trash:
    '<path d="M3.5 6.5h17M9 6.5V4.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M6 6.5l1 13a1.5 1.5 0 0 0 1.5 1.4h7a1.5 1.5 0 0 0 1.5-1.4l1-13"/><path d="M10 11v6M14 11v6"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  palette:
    '<path d="M12 3a9 9 0 1 0 0 18c1 0 1.6-.7 1.6-1.5 0-.4-.2-.8-.5-1.1-.3-.3-.4-.6-.4-1 0-.8.7-1.5 1.5-1.5H16a5 5 0 0 0 5-5c0-4.4-4-7.9-9-7.9z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10" cy="7" r="1.2" fill="currentColor"/><circle cx="14.5" cy="7" r="1.2" fill="currentColor"/><circle cx="17" cy="11" r="1.2" fill="currentColor"/>',
  check: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="m8 12 3 3 5-6"/>',
  note: '<path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-10z"/><path d="M14 3.5v5h5"/><path d="M8.5 13h7M8.5 16.5h4.5"/>',
  collapse: '<path d="m7 20 5-5 5 5"/><path d="m7 4 5 5 5-5"/>',
  focus:
    '<circle cx="12" cy="12" r="3"/><path d="M3.5 8V5.5a2 2 0 0 1 2-2H8M16 3.5h2.5a2 2 0 0 1 2 2V8M20.5 16v2.5a2 2 0 0 1-2 2H16M8 20.5H5.5a2 2 0 0 1-2-2V16"/>',
  borders:
    '<rect x="3.5" y="3.5" width="17" height="17" rx="4" stroke-dasharray="3.2 2.6"/><rect x="8.5" y="9.5" width="7" height="5" rx="1.5"/>',
  outline:
    '<circle cx="4.5" cy="6" r="1.2" fill="currentColor"/><circle cx="8.5" cy="12" r="1.2" fill="currentColor"/><circle cx="8.5" cy="18" r="1.2" fill="currentColor"/><path d="M8 6h12.5M12 12h8.5M12 18h8.5"/>',
  tidy:
    '<path d="M11 3.5 12.6 8l4.4 1.6-4.4 1.6L11 15.6l-1.6-4.4L5 9.6 9.4 8z"/><path d="m18.5 14 .8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/><path d="m5 17 .6 1.4L7 19l-1.4.6L5 21l-.6-1.4L3 19l1.4-.6z"/>',
  'zoom-in': '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5M11 8v6M8 11h6"/>',
  'zoom-out': '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5M8 11h6"/>',
  fit: '<path d="M15 3.5h5.5V9M9 20.5H3.5V15M20.5 3.5 14 10M3.5 20.5 10 14"/>',
  share: '<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 13.5v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
  image:
    '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m20.5 16-4.5-4.5L6 19.5"/>',
  vector:
    '<rect x="3" y="3" width="5" height="5" rx="1"/><rect x="16" y="16" width="5" height="5" rx="1"/><path d="M8 5.5h5.5a5 5 0 0 1 5 5V16"/>',
  markdown:
    '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M6 15V9l2.75 3L11.5 9v6"/><path d="M17 9v6M14.8 12.8 17 15l2.2-2.2"/>',
  pencil: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  mindmap:
    '<rect x="8" y="9.5" width="8" height="5" rx="2.5"/><path d="M16 12c2.2 0 2-5.5 5-5.5M16 12c2.2 0 2 5.5 5 5.5M8 12c-2.2 0-2-5.5-5-5.5M8 12c-2.2 0-2 5.5-5 5.5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  textbox:
    '<path d="M5 3.5h14a1.5 1.5 0 0 1 1.5 1.5v10.5l-5 5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5z"/><path d="M15.5 20.5V17a1.5 1.5 0 0 1 1.5-1.5h3.5"/><path d="M7.5 8.5h9M7.5 12h6"/>',
  format: '<path d="M3 19.5 8.5 5h1L15 19.5"/><path d="M5 14.5h8"/><path d="M15.5 13.5c.6-1.3 1.8-2 3.2-2 1.8 0 2.8 1 2.8 2.8v5.2M21.5 16.2c-3.6-.2-5.7.5-5.7 2 0 .9.7 1.5 1.8 1.5 2 0 3.9-1.2 3.9-3.5"/>',
  code: '<path d="m8.5 7.5-5 4.5 5 4.5M15.5 7.5l5 4.5-5 4.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3.1-3.1a4 4 0 0 0-5.7-5.7l-1.3 1.3"/><path d="M14 10a4 4 0 0 0-5.7 0l-3.1 3.1a4 4 0 0 0 5.7 5.7l1.3-1.3"/>',
  wikilink: '<path d="M8 4H5v16h3M16 4h3v16h-3"/><path d="M9.5 12h5"/>',
  list: '<circle cx="5" cy="6.5" r="1.2" fill="currentColor"/><circle cx="5" cy="12" r="1.2" fill="currentColor"/><circle cx="5" cy="17.5" r="1.2" fill="currentColor"/><path d="M9.5 6.5h11M9.5 12h11M9.5 17.5h11"/>',
  'align-left': '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>',
  'align-center': '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>',
  'align-right': '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  swatches:
    '<path d="M4 4.5h5a1 1 0 0 1 1 1V17a3.5 3.5 0 0 1-7 0V5.5a1 1 0 0 1 1-1z"/><circle cx="6.5" cy="17" r=".9" fill="currentColor"/><path d="m10 8.2 3.4-3.4a1 1 0 0 1 1.4 0l3.4 3.4a1 1 0 0 1 0 1.4L10 17.8"/><path d="M8.2 20.5h11.3a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1h-3.6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pin: '<path d="M9 3.5h6l-1 5.2 3.5 3.3v1.7h-11V12L10 8.7z"/><path d="M12 13.7v6.8"/>',
  unpin: '<path d="M9 3.5h6l-1 5.2 3.5 3.3v1.7h-11V12L10 8.7z"/><path d="M12 13.7v6.8"/><path d="M4 4l16 16"/>',
  group:
    '<rect x="2.5" y="3.5" width="19" height="17" rx="4.5" stroke-dasharray="3 2.4"/><rect x="6" y="7.5" width="6" height="4" rx="1.2"/><rect x="12" y="13" width="6" height="4" rx="1.2"/>',
  ungroup: '<rect x="2.5" y="3.5" width="19" height="17" rx="4.5" stroke-dasharray="3 2.4"/><path d="m9 9 6 6M15 9l-6 6"/>',
  'note-pin':
    '<path d="M11.5 3.5h7.5a1.5 1.5 0 0 1 1.5 1.5v6l-3 3h-6a1.5 1.5 0 0 1-1.5-1.5V5a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M13 7.3h5M13 10.3h3"/><rect x="2.5" y="15" width="7.5" height="5.5" rx="1.6"/><path d="M8.5 15 10 13.5" stroke-dasharray="1.4 1.6"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>',
  explain:
    '<rect x="3.5" y="3.5" width="17" height="6" rx="2"/><path d="M8.5 14.5h12M8.5 18.5h8"/><circle cx="5" cy="14.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="5" cy="18.5" r="1.1" fill="currentColor" stroke="none"/>',
  'explain-all':
    '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  relation:
    '<rect x="2.5" y="14.5" width="6.5" height="6" rx="1.6"/><rect x="15" y="3.5" width="6.5" height="6" rx="1.6"/><path d="M9 17.5c4.6 0 8-2.4 9.2-6.6"/><path d="m15.8 12.6 2.5-1.8 1.6 2.6"/>',
  submap:
    '<rect x="3.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M8.5 5.5v-.5a1.5 1.5 0 0 1 1.5-1.5h9a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-.5"/>',
  'submap-open':
    '<rect x="3.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M8.5 5.5v-.5a1.5 1.5 0 0 1 1.5-1.5h9a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-.5"/><path d="M8 14.5h3.5M10 12.5l2 2-2 2"/>',
  'submap-off':
    '<rect x="3.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M8.5 5.5v-.5a1.5 1.5 0 0 1 1.5-1.5h9a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-.5"/><path d="M7.5 12.5l4 4M11.5 12.5l-4 4"/>',
  back: '<path d="M10 5.5 3.5 12l6.5 6.5"/><path d="M4 12h16.5"/>',
  help: '<circle cx="12" cy="12" r="8.6"/><path d="M9.7 9.5a2.4 2.4 0 0 1 4.6.9c0 1.6-2.3 2.1-2.3 3.6"/><circle cx="12" cy="17" r="1" fill="currentColor" stroke="none"/>',
  globe: '<circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8M12 3.4c2.4 2.4 3.6 5.3 3.6 8.6s-1.2 6.2-3.6 8.6c-2.4-2.4-3.6-5.3-3.6-8.6s1.2-6.2 3.6-8.6z"/>',
  swap: '<path d="M4 8h15.5M16 4.5 19.5 8 16 11.5"/><path d="M20 16H4.5M8 12.5 4.5 16 8 19.5"/>',
};

/** Rohes SVG-Innenleben eines Symbols (24×24), z. B. für Obsidians addIcon. */
export function iconPaths(name: string): string {
  return PATHS[name] ?? '';
}

export function icon(doc: Document, name: string): SVGSVGElement {
  const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('mm-icon');
  for (const child of iconNodes(name)) svg.append(doc.importNode(child, true));
  return svg;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const parsed = new Map<string, Element[]>();

/** Die Formen eines Symbols als SVG-Elemente (einmal geparst, ohne innerHTML). */
function iconNodes(name: string): Element[] {
  let nodes = parsed.get(name);
  if (!nodes) {
    const src = `<svg xmlns="${SVG_NS}">${PATHS[name] ?? ''}</svg>`;
    const root = new DOMParser().parseFromString(src, 'image/svg+xml').documentElement;
    nodes = root.namespaceURI === SVG_NS ? [...root.children] : [];
    parsed.set(name, nodes);
  }
  return nodes;
}

/**
 * Feste, eigene Markup-Zeichenkette (SVG-Grafik) in Knoten für `doc` umwandeln,
 * ohne innerHTML. Gedacht nur für Zeichenketten aus diesem Plugin, nie für Fremdinhalt.
 */
export function markupNodes(doc: Document, markup: string): Node[] {
  const parsed = new DOMParser().parseFromString(`<body>${markup}</body>`, 'text/html');
  return [...parsed.body.childNodes].map((n) => doc.importNode(n, true));
}
