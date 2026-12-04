# Mindmap Notes

**Turn any Markdown note into a mind map – and keep it plain Markdown.**

Mindmap Notes is an [Obsidian](https://obsidian.md) plugin that opens your notes as a colorful, freely arrangeable mind map. Every change you make in the mind map is written straight back to the note as ordinary headings and lists, and every change in the note shows up in the mind map at once. Your notes stay readable, searchable and portable, with or without the plugin.

![A mind map in Mindmap Notes](docs/img/readme/overview.png)

## Why Mindmap Notes?

- **Your note is the mind map.** `#` becomes the central topic, `##` the main branches, list items the subtopics. No separate file format, no lock-in.
- **Arrange freely.** Topics are laid out automatically and balanced left and right. Drag any topic wherever you like, and its whole branch moves with it.
- **Made for learning.** Write `Term :: explanation` and the map shows only the term until you hover or expand it. Draw labeled cross-links between any two topics.
- **Big maps stay manageable.** Collapse branches, focus on one branch, or turn a topic into a sub-map you can zoom into.
- **Help built in.** A small info icon on every control explains it with an animated picture, steps and shortcuts.
- **English and German.** Switch the whole interface with one click.

## Features

### Mind map and Markdown in one
- Open any note as a mind map, or right-click a note → **Open as mind map (and remember)**.
- Mind maps always open graphically: from the file explorer, links, search and after a restart. The marker is the `mindmap-plugin` property in the frontmatter.
- Switch between mind map and Markdown with one button or the command **Toggle between mind map and Markdown**.
- Unchanged Markdown is saved back character for character. Frontmatter, text before the first heading and code blocks are kept.
- Layout, colors and positions live in a small block at the end of the note that is hidden in reading view.
- A small mind map icon marks mind maps in the file explorer.

### Editing
- **Tab** adds a subtopic, **Enter** a sibling. Click into a topic to place the cursor exactly there.
- Arrow keys to move around, drag and drop to re-parent, **⌥** or **⌘ ↑ / ↓** to reorder.
- Undo and redo for everything. Copy and paste branches as Markdown lists, also from other notes.
- Bold, italic, strikethrough, highlight, code, links and lists, with a format bar while you type.
- Font size and text color per topic. Text gets slightly smaller with every level.
- Checkboxes, notes under a topic, `[[wikilinks]]`, web links, images, emojis and `#tags`.

### Layout and overview
- Automatic layout, free positioning, and **Arrange automatically** to reset.
- Several mind maps on one page: double-click an empty spot.
- Infinite canvas, zoom from 15 to 300 %.
- Collapse and expand branches, **autofocus** on one branch, branch frames, and an **outline** sidebar.
- **Sub-maps:** turn a topic into its own mind map and zoom in and out with an animation. Sub-maps can be nested.

### Learning
- **Term :: explanation** with several bullet points per term. **Show explanations** opens all of them at once, for revision or as a study sheet.
- **Cross-links** with labels such as “causes” or “needed for”, stored in Markdown as `→ label: target`.
- **Groups** around related topics and text boxes. The group title becomes a tag, so Obsidian's tag view and search find it.

![Explanations opened in the mind map](docs/img/readme/explain.png)

### Design
- **17 themes** with a preview gallery, 6 of them dark, plus an **Obsidian** theme that follows your light or dark mode.
- **Color & opacity** for every topic, text box and group: border, background and transparency.
- **Custom palettes** with 1–12 branch colors and background opacity. Save them as templates and reuse them in every mind map.

![Theme gallery](docs/img/readme/gallery.png)

### Text boxes, selection, export
- Free **text boxes** for comments, with headings, lists and checkboxes. Pin one to a topic and it moves with it.
- Multi-select with **⇧ click** or a selection rectangle. Color, group and delete act on everything selected.
- Export as **PNG** or **SVG**, including text boxes, groups, cross-links and formatting. The file lands next to the note in your vault.

![Dark theme “Night”](docs/img/readme/night.png)

## How Markdown becomes a mind map

```markdown
---
mindmap-plugin: basic
---

# Trip Planning              ← central topic

## Destinations              ← main branch
- Portugal                   ← subtopics, as deep as you like
	- Lisbon
- [[Norway]]                 ← link to another note
- Croatia :: Adriatic coast  ← term with an explanation

## Packing list
- [x] Passport               ← checkbox
- [ ] Sunscreen

## Budget
- Rental car
	→ needed for: Algarve    ← labeled cross-link
```

Share a mind map by sharing the `.md` file. People with Mindmap Notes see the map, everyone else sees a tidy outline.

## Getting started

1. Install **Mindmap Notes** from *Settings → Community plugins → Browse* and enable it.
2. Click the mind map icon in the left ribbon, or run **Create new mind map** from the command palette.
3. Press **Tab** for a subtopic and **Enter** for the next topic. Click **Basics** in the bottom left corner for all mouse and keyboard controls.

To turn an existing note into a mind map, right-click it and choose **Open as mind map (and remember)**.

### Settings
- Language (English / German)
- Default theme for new mind maps
- Always open mind maps graphically
- Folder for new mind maps
- Manage custom color palettes

### Manual installation
Download `main.js`, `manifest.json` and `styles.css` from the [latest release](../../releases/latest), copy them into `<your vault>/.obsidian/plugins/mindmap-notes/`, restart Obsidian and enable **Mindmap Notes** under *Community plugins*.

Each release also has an installer package with installers for macOS and Windows, a German installation guide and user manual, and the example mind map “Solar Power” that shows every feature.

## Compatibility
- Obsidian 1.5 or later, on desktop (macOS, Windows, Linux) and mobile.
- Works with any sync method, because a mind map is just a Markdown file.
- No network access, no telemetry, no account.

## Development

```bash
npm install
npm run build      # type check and build main.js
npm test           # tests for Markdown conversion and layout
npm run dev        # rebuild on every change
npm run demo       # build the browser demo (demo/index.html, serve the folder locally)
```

The mind map core in `src/core/` does not depend on Obsidian. The browser demo uses the same code. Notes on design decisions, the Markdown format and the code layout are in [docs/Entwicklung.md](docs/Entwicklung.md) (German).

## License

[MIT](LICENSE) © 2026 Holger Turck
