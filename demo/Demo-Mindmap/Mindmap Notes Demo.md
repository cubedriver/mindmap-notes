---
mindmap-plugin: basic
tags: [mindmap, demo]
---

Diese Notiz zeigt alle Funktionen von Mindmap Notes. Text vor der ersten Überschrift (wie dieser) bleibt beim Speichern erhalten, erscheint aber nicht in der Mindmap.

# Mindmap Notes 🧠

Notiz zum Hauptthema: Jede Notiz in Obsidian lässt sich als Mindmap öffnen. Jede Änderung wird sofort als normales Markdown gespeichert.

## 🔤 Text & Format

- **fett**, *kursiv* und ~~durchgestrichen~~
- ==markiert== und `Code`
- Schriftgrößen
	- Klein
	- Groß
	- Sehr groß
- Eigene Textfarbe
- Emojis als Icons 🚀 ⭐ 💡
- Tags im Titel #lernen

## 🔗 Links & Bilder

- [[Benutzerhandbuch]] öffnet die Notiz
- [[Benutzerhandbuch|Link mit Alias]]
- [Obsidian-Website](https://obsidian.md)
- Nackte URL: https://obsidian.md
- ![[Demo-Bild.svg|140]]

## ✅ Aufgaben

- [x] Plugin installiert
- [x] Demo geöffnet
- [ ] Alle Funktionen ausprobiert
	⌘ Enter oder Klick auf die Checkbox schaltet um.
- Nummerierte Schritte
	1. Thema wählen
	2. Tab drücken
	3. Lostippen

## 🎓 Lernkarten

- Mitochondrium :: Kraftwerk der Zelle
	:: erzeugt ATP
	:: hat eigene DNA
- Ribosom :: baut Proteine
	:: liest die mRNA ab
- Zellkern :: enthält die Erbinformation
- `std::vector` bleibt ein normaler Titel

## 🔀 Querverbindungen

- Wetter
	- Regen
		→ verursacht: Nasse Straße
	- Sonne
	- Wind
- Verkehr
	- Nasse Straße
		→ erhöht: Unfallrisiko
	- Stau
- Folgen
	- Unfallrisiko
	- Verspätung
- Nur ein Pfeil, ohne Beschriftung
	→ Wetter
- Gleiche Titel
	- A
		- Beispiel
			→ siehe auch: Mindmap Notes 🧠 / 🔀 Querverbindungen / Gleiche Titel / B / Beispiel
		- Anderes
	- B
		- Etwas
		- Beispiel

## 🎨 Farben & Stil

- Eigene Zweigfarbe
	- erbt die Farbe
	- auch die Linien
- Eigener Hintergrund
- Halb durchsichtig
- Alles zusammen
- Rahmen um Zweige
- Eigene Palette & Deckkraft
	Die Zweigfarben dieser Mindmap stammen aus der Palette „Demo-Palette“, die Hintergründe haben 90 % Deckkraft. Beides steht im Einstellungsblock und bleibt so auch ohne gespeicherte Vorlage erhalten.

## 🧭 Layout

- Frei verschoben
	- der Teilbaum wandert mit
- Eingeklappt
	- Versteckt 1
	- Versteckt 2
	- Versteckt 3
- ✨ Automatisch anordnen setzt alles zurück

## 📦 Umrandungen

- Apfel #Obst
- Birne #Obst
- Kirsche #Obst
- Karotte

## 💬 Textboxen

- Notizzettel
- Mit Rahmen, zentriert
- Reiner Text, rechtsbündig
- An ein Thema geheftet

## 👆 Bedienung

- Tab: Unterthema
- Enter: Nachbarthema
- Leertaste: ein- und ausklappen
- Ziehen: frei verschieben
	⌥ beim Loslassen sortiert in die Reihenfolge ein, auf ein anderes Thema ziehen hängt um.
- Rechtsklick: Farbe & Deckkraft
- ⌘ G: Umranden
- ⇧ Doppelklick: Textbox
- ⌘ Z / ⇧ ⌘ Z: Rückgängig / Wiederholen
- ⌘ C / ⌘ V: als Markdown-Liste
- Werkzeugleiste
	- Stilvorlagen-Galerie
	- Autofokus
	- Gliederung
	- Alle Erklärungen zeigen
	- Export als PNG und SVG
	- Markdown-Ansicht

# Zweite Mindmap 🌍
→ gehört zu: Mindmap Notes 🧠

Mehrere Mindmaps auf einer Seite: Doppelklick auf eine freie Fläche oder eine weitere Überschrift `#` im Markdown.

## Feste Position

- frei auf der Seite verschoben

## Eigene Querverbindung

- zur ersten Mindmap

%% mindmap:settings
```json
{
  "theme": "classic",
  "branchBorders": true,
  "palette": [
    "#E8505B",
    "#F0932B",
    "#E8B51A",
    "#5BAF4A",
    "#22A6B3",
    "#4A69BD",
    "#9B59B6",
    "#E056A0",
    "#8C6239",
    "#2D6A4F"
  ],
  "paletteName": "Demo-Palette",
  "opacity": 90,
  "nodes": {
    "Mindmap Notes 🧠": {
      "fs": "l"
    },
    "Mindmap Notes 🧠 / 🔤 Text & Format / Schriftgrößen / Klein": {
      "fs": "s"
    },
    "Mindmap Notes 🧠 / 🔤 Text & Format / Schriftgrößen / Groß": {
      "fs": "l"
    },
    "Mindmap Notes 🧠 / 🔤 Text & Format / Schriftgrößen / Sehr groß": {
      "fs": "xl"
    },
    "Mindmap Notes 🧠 / 🔤 Text & Format / Eigene Textfarbe": {
      "tc": "#C62F3A"
    },
    "Mindmap Notes 🧠 / 🎨 Farben & Stil / Eigene Zweigfarbe": {
      "col": "#111111"
    },
    "Mindmap Notes 🧠 / 🎨 Farben & Stil / Eigener Hintergrund": {
      "bg": "#FFF3BF"
    },
    "Mindmap Notes 🧠 / 🎨 Farben & Stil / Halb durchsichtig": {
      "bg": "#22A6B3",
      "a": 35
    },
    "Mindmap Notes 🧠 / 🎨 Farben & Stil / Alles zusammen": {
      "col": "#E056A0",
      "fs": "l",
      "tc": "#B02A78",
      "bg": "#FFDEEB"
    },
    "Mindmap Notes 🧠 / 🧭 Layout / Frei verschoben": {
      "x": -110,
      "y": -10
    },
    "Mindmap Notes 🧠 / 🧭 Layout / Eingeklappt": {
      "c": 1
    },
    "Zweite Mindmap 🌍": {
      "px": 0,
      "py": 880
    }
  },
  "texts": [
    {
      "text": "# Willkommen 👋\nDiese Mindmap zeigt **alle Funktionen** von Mindmap Notes.\n\n- Fahre über die 🎓 Lernkarten\n- Ziehe Themen frei herum\n- [ ] Rechtsklick auf ein Thema\n- [x] Diese Bemerkung lesen",
      "x": -190,
      "y": -900,
      "w": 300
    },
    {
      "text": "**Textbox mit Rahmen**\nzentriert, eigene Farbe",
      "x": 200,
      "y": -885,
      "w": 220,
      "st": "outline",
      "col": "#4A69BD",
      "al": "center"
    },
    {
      "text": "Reiner Text,\nrechtsbündig und groß",
      "x": 200,
      "y": -805,
      "w": 220,
      "st": "plain",
      "fs": "l",
      "tc": "#2F7A2A",
      "al": "right"
    },
    {
      "text": "📌 Ich hänge an **„An ein Thema geheftet“** und wandere mit.",
      "x": -330,
      "y": -140,
      "w": 190,
      "col": "#9B59B6",
      "bg": "#E5DBFF",
      "at": "Mindmap Notes 🧠 / 💬 Textboxen / An ein Thema geheftet"
    },
    {
      "text": "Obst 🍓 – auch Textboxen können in einer Umrandung liegen.",
      "x": -670,
      "y": 118,
      "w": 180,
      "g": [
        "Obst"
      ]
    }
  ],
  "groups": [
    {
      "tag": "Obst",
      "title": "Obst 🍎",
      "col": "#5BAF4A",
      "bg": "#D3F9D8",
      "a": 40
    }
  ]
}
```
%%
