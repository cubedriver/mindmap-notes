# Mindmap Notes für Obsidian – Entwickler-Notizen

Die englische README für GitHub und den Obsidian-Store steht in `README.md` im Hauptordner. Diese Datei sammelt die deutschen Notizen zu Entscheidungen, Markdown-Format, Bedienung und Entwicklung.

Mindmaps im Stil von SimpleMind, direkt auf Markdown-Notizen. Jede Notiz lässt sich als Mindmap öffnen. Jede Änderung in der Mindmap wird sofort als normales Markdown gespeichert, und umgekehrt.

---

## 1. Entscheidung: Obsidian-Plugin statt eigener Mac-App

| Kriterium | Obsidian-Plugin | Eigene Mac-App |
|---|---|---|
| Markdown-Dateien öffnen und speichern | schon da (Vault, Dateibaum, Autosave) | selbst bauen: Dateidialoge, Speichern, Konflikte |
| Wikilinks `[[…]]`, Bilder `![[…]]`, Tags | Obsidian löst sie auf | müsste man nachbauen |
| Sync (iCloud, Obsidian Sync, Git) | funktioniert sofort | selbst lösen |
| iPad/iPhone | dasselbe Plugin läuft auch mobil | eigene iOS-App nötig |
| Verteilung | 3 Dateien in den Plugin-Ordner kopieren | Signieren und Notarisieren (Apple-Entwicklerkonto, 99 $/Jahr) |
| Unabhängig von Obsidian | nein | ja |
| Aufwand | klein | etwa drei- bis fünfmal so groß |

**Ergebnis:** Das Lastenheft dreht sich um Markdown-Dateien (Markdown → Mindmap → Markdown). Obsidian verwaltet diese Dateien schon. Ein Plugin bringt deshalb mit dem geringsten Aufwand den größten Nutzen.

Damit die Tür zur eigenen App offen bleibt, hängt der gesamte Mindmap-Kern (`src/core/`) **nicht von Obsidian ab**. Die Browser-Demo in `demo/` nutzt genau diesen Kern ohne Obsidian. Eine spätere Mac-App kann ihn eins zu eins übernehmen.

## 2. Ist Rust die richtige Sprache?

**Für das Plugin: nein.** Obsidian-Plugins laufen als JavaScript in Obsidian (Electron bzw. die WebView auf iOS und Android). Rust ginge nur als WebAssembly-Modul. Das bringt hier nichts:

- Die Arbeit ist klein. Eine Notiz mit einigen hundert Themen wird in unter einer Millisekunde gelesen und angeordnet.
- Die eigentliche Arbeit ist Oberfläche: Zeichnen, Ziehen, Tastatur, Textbearbeitung. Das passiert ohnehin im DOM, und jeder Aufruf aus WASM müsste über eine JS-Brücke gehen.
- Build und Fehlersuche würden komplizierter, das Plugin größer, und Mitwirkende bräuchten zwei Sprachen.

**Für eine spätere eigene Mac-App: ja, als Tauri-App.** Tauri nutzt Rust für das App-Gerüst (Fenster, Dateizugriff, Menüs) und eine Web-Oberfläche. Diese Oberfläche wäre genau der vorhandene `src/core/`. Die App würde dadurch klein (wenige MB) und schnell, und der Mindmap-Code bliebe derselbe. Eine reine Rust-Oberfläche (egui, Iced) wäre dagegen ein kompletter Neubau, mit Schwächen bei Textbearbeitung, Eingabemethoden und Barrierefreiheit. Für das echteste Mac-Gefühl wäre Swift/SwiftUI die erste Wahl, aber nur für den Mac.

**Gewählt:** TypeScript für Plugin und Kern; Rust (Tauri) erst, falls eine eigenständige App gebraucht wird.

## 3. Abgleich mit dem Free-Funktionsumfang von SimpleMind

Quelle: simplemind.eu, Seiten *Features* und *Features & Pricing* (Stand 01.12.2026). Auf dem Desktop gibt es SimpleMind nur als Pro- oder Testversion. Der „Free“-Umfang stammt aus der Mobil-App.

| SimpleMind Free | Umsetzung |
|---|---|
| Freies Layout: Themen beliebig platzieren | ✅ Jedes Thema lässt sich mit der Maus frei verschieben, der Teilbaum wandert mit. „Automatisch anordnen“ (✨) setzt alles zurück |
| Horizontales Auto-Layout | ✅ Grundanordnung: Zweige links und rechts ausbalanciert, im Uhrzeigersinn |
| Drag & Drop zum Umsortieren und Umhängen | ✅ auf ein Thema ziehen = umhängen; mit gedrückter ⌥-Taste loslassen = in der Reihenfolge einsortieren |
| Praktisch unbegrenzte Seitengröße | ✅ unendliche Fläche, Verschieben, Zoom 15–300 % |
| Mehrere Mindmaps auf einer Seite | ✅ Doppelklick auf freie Fläche = neues Hauptthema; im Markdown mehrere `#`-Überschriften |
| 15+ Stilvorlagen | ✅ 17 Stilvorlagen, wählbar in einer Galerie mit Vorschau (Formen: abgerundet, Kapsel, eckig, Unterstrich; Linien: verjüngt, Kurve, Winkel, gerade). Die Schrift wird mit jeder Ebene etwas kleiner |
| Stilvorlagen für den Dunkelmodus | ✅ 6 dunkle Vorlagen, dazu „Obsidian“, das sich dem hellen oder dunklen Theme anpasst |
| Eigene Farbpaletten *(über Free hinaus)* | ✅ Paletten-Manager: eigene Zweigfarben (1–12) zu jeder Stilvorlage, als Vorlage speichern, anwenden, ersetzen und löschen; dazu die Deckkraft der Hintergründe von Themen und Textboxen (0–100 %) |
| Zweige ein- und ausklappen | ✅ Knopf am Thema oder Leertaste; zeigt die Zahl der versteckten Themen |
| Autofokus | ✅ blendet alles außer dem gewählten Zweig ab |
| Zweige mit Rahmen hervorheben | ✅ „Rahmen“ |
| Gliederungsansicht | ✅ Seitenleiste „Gliederung“; außerdem ist die Notiz selbst eine Gliederung |
| Teilen, z. B. als PDF | ✅ Export als PNG und SVG; liegt danach neben der Notiz im Vault (kein direkter PDF-Export: PNG z. B. in der macOS-Vorschau als PDF sichern) |
| Bilder, Icons, Labels, Checkboxen *(laut Free-Karte)* | ✅ Bilder `![[bild.png]]`, Emojis als Icons, Checkboxen `- [ ]`, Tags `#tag` |
| Links zu Dokumenten und Webseiten | ✅ `[[Notiz]]` öffnet die Notiz in Obsidian, `[Text](https://…)` den Browser |
| Farben pro Zweig | ✅ „Farbe & Deckkraft“: eigene Rahmen- und Hintergrundfarbe samt Deckkraft für jedes Thema (mit Teilbaum), jede Textbox und jede Umrandung |
| Keine Werbung, keine Registrierung | ✅ |

Zusätzlich: freie **Textboxen** für Bemerkungen (mehrzeilig, mit Aufzählungen, Zwischenüberschriften und Checkboxen; Darstellung als Zettel, mit Rahmen oder als reiner Text) und **Textformat** für Themen und Textboxen (fett, kursiv, durchgestrichen, markiert, Code, Links; Schriftgröße, Textfarbe, bei Textboxen auch Ausrichtung). Formatierung bleibt im PNG/SVG-Export erhalten.

Ebenfalls zusätzlich (in SimpleMind nur Pro): Notizen zu Themen (Fließtext unter einer Überschrift), Undo/Redo, Kopieren und Einfügen von Teilbäumen als Markdown-Liste.

Ebenfalls zusätzlich, zum Lernen: **Querverbindungen** mit Beschriftung zwischen beliebigen Themen, **Begriff :: Erklärung** mit mehreren Stichpunkten (beim Darüberfahren oder aufgeklappt), **Umrandungen** für zusammengehörige Elemente (im Markdown als Tag) und Bemerkungen, die an einem Thema **angeheftet** sind.

Ebenfalls zusätzlich, für große Themen: **Sub-Mindmaps**. Ein Thema lässt sich in der Leiste am gewählten Thema als *Kern einer Sub-Mindmap* festlegen. Seine Unterthemen verschwinden dann aus der Mindmap; ein Kartenstapel mit Anzahl markiert das Thema. Ein Klick auf das Stapel-Symbol zoomt animiert hinein: Der Kern steht dann als Hauptthema in der Mitte, die übergeordnete Mindmap ist ausgeblendet. „← Zurück“ über dem Kern (oder Esc, ⇧⌘↑, der Pfad oben links) zoomt wieder heraus; ⇧⌘↓ öffnet die Sub-Mindmap des gewählten Themas. Sub-Mindmaps lassen sich verschachteln. Im Markdown bleiben die Unterthemen ganz normal unter dem Kern stehen; nur die Markierung steht im Layout-Block (`"sub": 1`).

Nicht umgesetzt (in SimpleMind Pro): weitere Auto-Layouts (vertikal, radial, Liste …), Fortschrittsbalken, Diashow, eigene Stilvorlagen.

## 4. So wird Markdown zur Mindmap

```markdown
---
mindmap-plugin: basic        ← optional: Notiz öffnet automatisch als Mindmap
---

# Urlaubsplanung             ← Hauptthema (mehrere # = mehrere Mindmaps)

## Reiseziel                 ← Hauptzweig
- Portugal                   ← Unterthemen, beliebig tief
	- Lissabon
- [[Norwegen]]               ← Link auf eine andere Notiz

## Packliste
- [x] Reisepass              ← Checkbox
- [ ] Sonnencreme

## Ideen
Früh buchen lohnt sich.      ← Notiz zum Thema „Ideen“

%% mindmap:settings          ← nur, wenn nötig: Stil, Layout, Positionen,
```json                         Farben, Schriftgrößen, eingeklappte Zweige
{ "theme": "night" }            und freie Textboxen. In der Leseansicht
```                             unsichtbar.
%%
```

- Unverändertes Markdown bleibt beim Speichern Zeichen für Zeichen gleich (durch Tests abgesichert).
- Frontmatter und Text vor der ersten Überschrift bleiben erhalten. Code-Blöcke werden nicht als Themen gelesen.
- Auszeichnungen wie **fett** oder ==markiert== stehen als normales Markdown im Thementext. Schriftgröße und Textfarbe stehen im Einstellungsblock (`fs`, `tc`).
- Eigene Zweigfarben und die Deckkraft stehen im Einstellungsblock (`palette`, `paletteName`, `opacity`). Die Mindmap behält ihre Farben also auch, wenn die Vorlage später gelöscht wird oder die Datei auf einem anderen Gerät ohne diese Vorlage geöffnet wird. Die Vorlagen selbst liegen in den Plugin-Einstellungen und lassen sich dort auch umbenennen und löschen.
- Freie Textboxen stehen im Einstellungsblock unter `texts` (Text, Position, Breite, Darstellung). Ihr Text ist Markdown und über die Obsidian-Suche auffindbar, erscheint aber nicht in der Leseansicht. Eine an ein Thema geheftete Textbox merkt sich das Thema über dessen Titelpfad (`at`); ihre Position gilt dann relativ zum Thema.
- Eigene Rahmen- und Hintergrundfarbe sowie Deckkraft je Element stehen im Einstellungsblock (`col`, `bg`, `a`).
- Umrandungen werden im Markdown zu Tags: Jedes umrandete Thema bekommt am Zeilenende das Tag der Umrandung, z. B. `- Portugal #Favoriten`. So taucht die Zuordnung auch in Obsidians Tag-Ansicht und Suche auf. Titel und Farbe der Umrandung stehen im Einstellungsblock unter `groups`. Wer im Markdown ein solches Tag an ein weiteres Thema schreibt, nimmt es damit in die Umrandung auf.
- `Begriff :: Erklärung` macht aus einem Thema eine Lernkarte: Die Mindmap zeigt den Begriff, die Erklärung erscheint beim Darüberfahren oder aufgeklappt. Weitere Stichpunkte stehen als eingerückte Zeilen `:: …` direkt darunter:

  ```markdown
  - Mitochondrium :: Kraftwerk der Zelle
  	:: erzeugt ATP
  	:: hat eigene DNA
  ```

  `::` zählt nur mit einem Leerzeichen dahinter und nicht in `Code`; `std::vector` bleibt also ein normaler Titel.
- Querverbindungen zwischen beliebigen Themen stehen als Zeile `→ Beschriftung: Ziel` direkt unter dem Ausgangsthema, ohne Beschriftung einfach `→ Ziel` (auch `->` wird gelesen). Das Ziel ist der Titel des Themas; gibt es den Titel mehrfach, wird der Pfad geschrieben, z. B. `→ beeinflusst: Wirtschaft / Sparen / Folgen`. Groß- und Kleinschreibung spielt beim Lesen keine Rolle. Eine Zeile, deren Ziel es nicht gibt, bleibt als Notiz stehen und geht nicht verloren.
- Positionen werden über den Pfad der Titel gespeichert (`Urlaubsplanung / Packliste`). Wer ein Thema im Markdown umbenennt, verliert nur dessen Sonderposition.

## 5. Bedienung

| Aktion | Taste / Maus |
|---|---|
| Unterthema anlegen | **Tab** |
| Nachbarthema anlegen | **Enter** (⇧ Enter: davor) |
| Text bearbeiten | in das Thema klicken: die Schreibmarke steht an der Klickstelle, der Text bleibt erhalten · Tippen bei gewähltem Thema oder **F2** schreibt am Ende weiter |
| Bearbeitung beenden | **Enter** · **Tab** = fertig und gleich ein Unterthema · **Esc** = verwerfen |
| Ein-/Ausklappen | **Leertaste** oder Knopf am Zweigende |
| Erledigt umschalten | **⌘ Enter** oder Klick auf die Checkbox |
| Navigieren | Pfeiltasten · ⇧ Tab = zum Elternthema |
| Thema frei verschieben | ziehen (der Teilbaum wandert mit) |
| Thema umhängen | auf ein anderes Thema ziehen |
| Reihenfolge ändern | **⌘ ↑ / ⌘ ↓** oder beim Ziehen **⌥** gedrückt halten |
| Alles neu anordnen | ✨ in der Werkzeugleiste |
| Löschen | **Entf / ⌫** |
| Rückgängig / Wiederholen | **⌘ Z / ⇧ ⌘ Z** |
| Kopieren / Ausschneiden / Einfügen | **⌘ C / ⌘ X / ⌘ V** (als Markdown-Liste; Einfügen aus anderen Notizen klappt auch) |
| Neue Mindmap auf der Seite | Doppelklick auf freie Fläche |
| Textbox für Bemerkungen | „Textbox“ in der Werkzeugleiste oder **⇧ Doppelklick** auf freie Fläche · ziehen = verschieben, rechter Rand = Breite · in der Box: Enter = neue Zeile, **Esc** oder **⌘ Enter** = fertig, Tab = Aufzählung einrücken |
| Text formatieren | beim Schreiben erscheint eine Formatleiste über dem Text · **⌘ B** fett, **⌘ I** kursiv, **⇧ ⌘ X** durchgestrichen, **⇧ ⌘ H** markiert, **⌘ K** Link · ohne Bearbeiten wirken ⌘ B / ⌘ I auf den ganzen Text |
| Schriftgröße, Textfarbe, Ausrichtung | „Aa“ (Textformat) in der Werkzeugleiste |
| Rahmen, Hintergrund, Deckkraft eines Elements | **Rechtsklick** auf das Element oder Farbpunkt in der kleinen Leiste am gewählten Element · Rahmen färbt bei Themen auch Linie und Unterthemen · eigene Farbe über den bunten Punkt · Regler = Deckkraft nur dieses Elements, „Standard“ = wieder die Einstellung der Mindmap · wirkt auf alle gewählten Elemente |
| Mehrere Elemente wählen | **⇧ Klick** (auch ⌘ Klick) · **⇧ Ziehen** auf freier Fläche zieht ein Auswahlrechteck |
| Textbox an ein Thema heften | Stecknadel in der Leiste an der Textbox, dann das Thema anklicken (Esc bricht ab) · oder an einem Thema „Bemerkung anheften“ · eine gepunktete Linie zeigt die Zuordnung, die Box wandert mit dem Thema und verschwindet mit eingeklapptem Zweig · durchgestrichene Nadel = lösen |
| Erklärung zum Begriff | im Thema `Begriff :: Erklärung` tippen, **⇧ Enter** = weiterer Stichpunkt · oder „Erklärung“ in der Leiste am Thema · Symbol am Thema anklicken = Erklärung auf-/zuklappen, Darüberfahren zeigt sie kurz · Auge in der Werkzeugleiste = alle Erklärungen zeigen |
| Querverbindung | „Querverbindung“ in der Leiste am Thema, dann das Zielthema anklicken (Esc bricht ab) · bei zwei gewählten Themen verbindet der Knopf sie direkt · danach Beschriftung tippen, z. B. „verursacht“ · Pfeil oder Beschriftung anklicken = wählen, Doppelklick = umbenennen · in der Leiste: Richtung umkehren, löschen |
| Umranden | Elemente wählen, dann **⌘ G** oder „Umranden“ · Titel eintippen (wird im Markdown zum Tag) · Titel anklicken = Umrandung wählen, Doppelklick = umbenennen · **⇧ ⌘ G** oder Entf entfernt nur die Umrandung |
| Eigene Farbpalette, Transparenz | Farbfächer-Symbol neben der Stilvorlage: Farbe anklicken = ändern, × = entfernen, + = hinzufügen · Regler „Deckkraft der Hintergründe“ · Name eingeben und **Speichern** legt eine Vorlage an (gleicher Name = **Ersetzen**) · Klick auf eine Vorlage wendet sie an · Papierkorb zweimal klicken = löschen · „Stilvorlage“ = zurück zu den eingebauten Farben |
| Fläche verschieben | ziehen oder scrollen · Zoom: ⌘ + Scrollrad bzw. Pinch |
| Hilfe | kleine **i**-Symbole erscheinen, sobald die Maus über einem Bedienelement ist: Darüberfahren zeigt eine Karte mit Erklärung, Grafik und Tastenkürzeln, Klick hält sie offen, **Esc** schließt · „Bedienung“ unten links fasst Maus und Tastatur zusammen · das **?** unten links blendet die Symbole aus und wieder ein (wird gemerkt) |
| Sprache | **DE \| EN** unten links schaltet die Oberfläche zwischen Deutsch und Englisch um (auch in den Plugin-Einstellungen; wird gemerkt, Inhalte bleiben unverändert) |

In Obsidian:

- Befehl **„Neue Mindmap erstellen“** oder das Mindmap-Symbol in der linken Leiste; fragt zuerst nach dem Namen
- Umbenennen: auf den Namen oben links in der Mindmap klicken (oder Befehl **„Mindmap umbenennen“**); Links im Vault werden angepasst
- Mindmaps öffnen immer grafisch: aus dem Dateibaum, über Links, die Suche und beim Neustart. Erkennungsmerkmal ist `mindmap-plugin` im Frontmatter
- Rechtsklick auf eine Notiz → **„Als Mindmap öffnen (und merken)“** macht eine normale Notiz zur Mindmap
- Im Dateibaum steht vor jeder Mindmap ein kleines Mindmap-Symbol
- Befehl **„Zwischen Mindmap und Markdown umschalten“** (am besten auf ein Tastenkürzel legen) oder der Knopf „Markdown“ in der Werkzeugleiste

## 6. Installation

```bash
npm install
npm run package
```

Das legt `dist/mindmap-notes/` und `dist/mindmap-notes-<version>.zip` an. Den Ordner `mindmap-notes` in den Vault kopieren, nach `<Vault>/.obsidian/plugins/`, oder in einem Schritt bauen und kopieren:

```bash
sh scripts/install.sh "/Pfad/zum/Vault"
```

Der Plugin-Ordner enthält diese drei Dateien:

- `main.js`
- `manifest.json`
- `styles.css`

Dann in Obsidian unter *Einstellungen → Community-Plugins* „Mindmap Notes“ aktivieren.

Zum Ausprobieren liegt im Installationspaket (`sh scripts/build-installer.sh`) der Ordner `Beispiel-Mindmaps` mit einer Lern-Mindmap zum Thema Solarstrom, die alle Funktionen nutzt: `Solarstrom` (deutsch) und `Solar Power` (englisch), jeweils samt eingebetteter Grafik. Einen der Ordner in den Vault ziehen und die Notiz darin öffnen. Die Quellen liegen in `Beispiele/`.

## 7. Entwicklung

| Befehl | Zweck |
|---|---|
| `npm test` | Tests für Markdown-Umwandlung und Layout |
| `npm run build` | Typprüfung und `main.js` erzeugen |
| `npm run package` | Installationspaket in `dist/` (Ordner und ZIP) |
| `npm run dev` | baut bei jeder Änderung neu |
| `npm run demo` | Browser-Demo bauen, dann `demo/index.html` über einen lokalen Server öffnen |

```
src/
  main.ts          Obsidian-Plugin: Befehle, Einstellungen, automatisches Öffnen
  view.ts          Obsidian-Ansicht (TextFileView) → verbindet Datei und Editor
  core/            unabhängig von Obsidian, wiederverwendbar (z. B. für eine Tauri-App)
    model.ts       Datenmodell
    markdown.ts    Markdown ⇄ Mindmap
    layout.ts      automatische Anordnung, freie Verschiebung, Verbindungslinien
    themes.ts      17 Stilvorlagen, eigene Farbpaletten (Vorlagen)
    icons.ts       Symbole der Werkzeugleiste
    help.ts        Hilfe: Info-Symbole, Hilfekarten und ihre Grafiken
    help-en.ts     englische Hilfetexte
    i18n.ts        Sprache der Oberfläche: tr('deutscher Text') → aktuelle Sprache
    i18n-en.ts     englische Übersetzungen
    inline.ts      Fett, Links, Bilder … in Themen und Textboxen
    editor.ts      interaktiver Editor (Zeichnen, Maus, Tastatur, Textboxen, Textformat, Export)
demo/              Browser-Demo: Markdown links, Mindmap rechts
Beispiele/         Beispiel-Mindmaps für das Installationspaket (Solarstrom / Solar Power)
test/              Tests (node --test)
```
