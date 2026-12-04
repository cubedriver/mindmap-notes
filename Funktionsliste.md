# Mindmap Notes – alle Funktionen

Stand: Version 0.4.1 · Autor: Holger Turck · Lizenz: MIT

Mindmap Notes zeigt Markdown-Notizen in Obsidian als Mindmap an und lässt sie dort bearbeiten. Jede Änderung wird sofort als normales Markdown gespeichert, mit Überschriften, Listen und Links. Umgekehrt erscheint jede Änderung im Markdown sofort in der Mindmap.

## Grundprinzip: Notiz und Mindmap in einem

- Jede Markdown-Notiz lässt sich als Mindmap öffnen. `#` wird zum Hauptthema, `##` zu Hauptzweigen, Listenpunkte werden zu Unterthemen, beliebig tief.
- Mindmaps öffnen sich immer grafisch: aus dem Dateibaum, über Links, über die Suche und nach einem Neustart. Erkennungsmerkmal ist die Eigenschaft `mindmap-plugin` im Frontmatter.
- Rechtsklick auf eine Notiz → **Als Mindmap öffnen (und merken)** macht aus einer normalen Notiz eine Mindmap.
- Mit einem Knopf oder Befehl wechselt man zwischen Mindmap und Markdown.
- Im Dateibaum steht vor jeder Mindmap ein kleines Mindmap-Symbol.
- Unverändertes Markdown bleibt beim Speichern Zeichen für Zeichen gleich. Frontmatter, Text vor der ersten Überschrift und Code-Blöcke bleiben erhalten.
- Layout, Farben und Positionen stehen in einem kleinen Block am Ende der Notiz, der in der Leseansicht unsichtbar ist. Ohne das Plugin bleibt die Notiz eine saubere Gliederung.
- Funktioniert mit Sync (iCloud, Obsidian Sync, Git) und auf dem iPad und iPhone.

## Mindmaps anlegen und verwalten

- Neue Mindmap über das Symbol in der linken Leiste oder den Befehl **Neue Mindmap erstellen**. Das Plugin fragt zuerst nach dem Namen.
- Umbenennen per Klick auf den Namen oben links oder mit dem Befehl **Mindmap umbenennen**. Links im Vault werden angepasst.
- Ein eigener Ordner für neue Mindmaps ist einstellbar.
- Mehrere Mindmaps auf einer Seite: Doppelklick auf eine freie Fläche legt ein neues Hauptthema an.

## Themen bearbeiten

- **Tab** legt ein Unterthema an, **Enter** ein Nachbarthema dahinter, **⇧ Enter** eines davor.
- Ein Klick in ein Thema setzt die Schreibmarke genau an die Klickstelle. Wer bei gewähltem Thema tippt oder **F2** drückt, schreibt am Ende weiter.
- Navigation mit den Pfeiltasten, **⇧ Tab** springt zum Elternthema.
- Rückgängig und Wiederholen (**⌘ Z / ⇧ ⌘ Z**) für alle Aktionen.
- Teilbäume lassen sich als Markdown-Liste kopieren, ausschneiden und einfügen. Einfügen aus anderen Notizen funktioniert ebenfalls.
- Löschen mit **Entf / ⌫** für Themen, Textboxen, Umrandungen und Querverbindungen.

## Text und Formatierung

- Fett, kursiv, durchgestrichen, markiert, Code, Weblink, Link auf eine Notiz und Aufzählung.
- Beim Schreiben erscheint eine Formatleiste über dem Text, dazu Tastenkürzel (⌘ B, ⌘ I, ⇧ ⌘ X, ⇧ ⌘ H, ⌘ K).
- Schriftgröße (klein bis sehr groß) und Textfarbe für jedes Thema und jede Textbox. Bei Textboxen lässt sich auch die Ausrichtung wählen.
- Die Schrift wird mit jeder Ebene automatisch etwas kleiner.

## Anordnen und Layout

- Automatische Anordnung: Die Zweige werden links und rechts ausbalanciert, im Uhrzeigersinn.
- Jedes Thema lässt sich mit der Maus frei platzieren, der Teilbaum wandert mit.
- Ein Thema, das man auf ein anderes zieht, wird dort angehängt. Mit gedrückter **⌥**-Taste oder **⌘ ↑ / ⌘ ↓** ändert man die Reihenfolge.
- **Automatisch anordnen** (✨) setzt alle Positionen zurück.
- Die Fläche ist unbegrenzt. Verschieben durch Ziehen oder Scrollen, Zoom von 15 bis 300 % (⌘ + Scrollrad oder Pinch).

## Überblick behalten

- Zweige ein- und ausklappen per Knopf am Zweigende oder mit der Leertaste. Eingeklappte Zweige zeigen die Zahl der versteckten Themen.
- **Autofokus** blendet alles außer dem gewählten Zweig ab.
- **Rahmen** hebt einen Zweig hervor.
- **Gliederung** in der Seitenleiste, inklusive Erklärungen, Textboxen, Umrandungen und Querverbindungen.
- **Sub-Mindmaps:** Ein Thema wird zum Kern einer eigenen Mindmap. Ein Kartenstapel zeigt, wie viele Themen darin stecken. Ein Klick zoomt animiert hinein, „← Zurück“, Esc oder der Pfad oben links zoomen wieder heraus. Sub-Mindmaps lassen sich verschachteln.

## Gestaltung

- **17 Stilvorlagen** in einer Galerie mit Vorschau, davon 6 dunkle. Dazu kommt die Vorlage „Obsidian“, die sich dem hellen oder dunklen Theme anpasst.
- Formen: abgerundet, Kapsel, eckig, Unterstrich. Linien: verjüngt, Kurve, Winkel, gerade.
- **Farbe & Deckkraft für jedes Element:** Rahmen, Hintergrund und Deckkraft für Themen (mit Teilbaum), Textboxen und Umrandungen, auch per Rechtsklick. Eine freie Farbe lässt sich über den bunten Punkt wählen. Auf dunklem Hintergrund wird die Schrift automatisch hell.
- **Eigene Farbpaletten:** 1 bis 12 Zweigfarben je Mindmap und die Deckkraft aller Hintergründe (0–100 %). Paletten lassen sich als Vorlage speichern, anwenden, ersetzen und löschen. Verwaltet werden sie auch in den Plugin-Einstellungen.
- Eine Standard-Stilvorlage für neue Mindmaps ist in den Einstellungen festlegbar.

## Aufgaben, Notizen und Links

- Checkboxen `- [ ]` / `- [x]`, umschaltbar per Klick oder **⌘ Enter**.
- Notizen zu einem Thema: Fließtext unter einer Überschrift.
- `[[Notiz]]` öffnet die Notiz in Obsidian, `[Text](https://…)` öffnet den Browser.
- Bilder `![[bild.png]]`, Emojis als Symbole und Tags `#tag`.

## Textboxen für Bemerkungen

- Freie Textboxen neben der Mindmap, angelegt über die Werkzeugleiste oder mit **⇧ + Doppelklick**.
- Mehrzeilig, mit Zwischenüberschriften, Aufzählungen und Checkboxen.
- Drei Darstellungen: Zettel, mit Rahmen oder reiner Text. Die Breite ist frei einstellbar.
- Eine Textbox lässt sich an ein Thema heften. Sie wandert dann mit dem Thema mit und verschwindet, wenn dessen Zweig eingeklappt wird.
- Der Text ist über die Obsidian-Suche auffindbar.

## Auswählen und umranden

- Mehrfachauswahl mit **⇧ Klick** oder **⌘ Klick**, Auswahlrechteck mit **⇧ Ziehen**.
- Farbe, Umranden und Löschen wirken auf alle gewählten Elemente.
- **Umrandungen** (⌘ G) fassen Themen und Textboxen mit einem Titel zusammen. Der Titel wird im Markdown zum Tag und ist damit in Obsidians Tag-Ansicht und Suche zu finden.

## Lernen mit der Mindmap

- **Begriff :: Erklärung:** Die Mindmap zeigt nur den Begriff. Die Erklärung erscheint beim Darüberfahren oder aufgeklappt im Thema und kann mehrere Stichpunkte haben.
- **Erklärungen zeigen** klappt alle Erklärungen auf einmal auf, zum Wiederholen oder als Lernblatt im Export.
- **Querverbindungen:** beschriftete Pfeile zwischen beliebigen Themen, quer über alle Zweige (z. B. „verursacht“). Die Richtung lässt sich umkehren, die Beschriftung umbenennen. Im Markdown stehen sie als `→ Beschriftung: Ziel`.

## Export

- Export als **PNG** und **SVG**, abgelegt neben der Notiz im Vault.
- Der Export enthält Textboxen, Umrandungen, Querverbindungen, aufgeklappte Erklärungen, eigene Farben und die Formatierung.
- Zum Weitergeben genügt die .md-Datei: Wer das Plugin hat, sieht die Mindmap, alle anderen eine ordentliche Gliederung.

## Hilfe und Sprache

- **Info-Symbole:** Ein kleines **i** erscheint an dem Bedienelement, über dem die Maus gerade ist. Die Hilfekarte zeigt eine bewegte Grafik, eine Erklärung, Schritte und Tastenkürzel. Bei ausgegrauten Knöpfen steht dabei, was fehlt.
- **Bedienung** unten links fasst alle Maus- und Tastaturgriffe auf einer Karte zusammen.
- Das **?** blendet die Hilfe aus und wieder ein. Die Wahl wird gemerkt.
- **Deutsch und Englisch:** Der Umschalter **DE | EN** wechselt die ganze Oberfläche sofort, auch in den Einstellungen. Beim ersten Start gilt die Sprache von Obsidian.

## Einstellungen

- Sprache
- Standard-Stilvorlage für neue Mindmaps
- Mindmaps immer grafisch öffnen (ein/aus)
- Ordner für neue Mindmaps
- Eigene Farbpaletten verwalten (umbenennen, löschen)

## Plattformen und Installation

- macOS, Windows und Linux. Das Plugin ist nicht auf den Desktop beschränkt und läuft auch auf iPad und iPhone (Android ist nicht eigens getestet). Voraussetzung ist Obsidian ab Version 1.5.
- Installationspaket mit Installationsprogramm für Mac und Windows. Die Installation von Hand funktioniert überall.
- Eine frühere Version unter dem alten Namen „Simple Mindmap“ wird automatisch abgelöst. Einstellungen und Farbpaletten werden dabei übernommen.
- Beispiel-Mindmap „Solarstrom“ (Englisch: „Solar Power“), die alle Funktionen zeigt.
- Keine Werbung, keine Registrierung, keine Internetverbindung nötig.
