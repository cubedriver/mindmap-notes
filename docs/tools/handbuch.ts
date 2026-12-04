// Benutzerhandbuch
import { VERSION, art, cover, note, page, shot, tbIcon } from './lib.ts';

const toolbarRows: [string, string, string, string, boolean?][] = [
  ['child', 'Unterthema', 'Neues Thema unter dem gewählten Thema', 'Tab', true],
  ['sibling', 'Nachbar', 'Neues Thema auf derselben Ebene', 'Enter'],
  ['textbox', 'Textbox', 'Freie Textbox für Bemerkungen anlegen', '⇧ Doppelklick'],
  ['palette', 'Farbe & Deckkraft', 'Rahmen, Hintergrund und Deckkraft des gewählten Elements', 'Rechtsklick'],
  ['format', 'Textformat', 'Fett, kursiv …, Schriftgröße, Textfarbe; bei Textboxen auch Ausrichtung und Darstellung', ''],
  ['group', 'Umranden', 'Gewählte Elemente mit einer beschrifteten Umrandung zusammenfassen', '⌘ G'],
  ['check', 'Checkbox', 'Macht aus dem Thema eine Aufgabe zum Abhaken', '⌘ Enter = erledigt'],
  ['note', 'Notiz', 'Längerer Text zu einem Thema', ''],
  ['explain', 'Erklärung', 'Erklärung zum Begriff mit einem oder mehreren Stichpunkten', ''],
  ['relation', 'Querverbindung', 'Beschrifteter Pfeil zu einem beliebigen anderen Thema', ''],
  ['collapse', 'Einklappen', 'Zweig zu- und aufklappen', 'Leertaste'],
  ['trash', 'Löschen', 'Gewähltes Thema, Textbox, Umrandung oder Querverbindung entfernen', 'Entf'],
  ['undo', 'Rückgängig', 'Letzte Änderung zurücknehmen, daneben Wiederholen', '⌘ Z · ⇧ ⌘ Z'],
  ['palette', 'Stilvorlage', 'Aussehen der ganzen Mindmap wählen (Galerie)', ''],
  ['swatches', 'Farbpalette & Transparenz', 'Eigene Zweigfarben, Deckkraft, gespeicherte Vorlagen', ''],
  ['focus', 'Autofokus', 'Blendet alles außer dem gewählten Zweig ab', ''],
  ['explain-all', 'Erklärungen zeigen', 'Alle Erklärungen aufklappen statt nur beim Darüberfahren', ''],
  ['borders', 'Rahmen', 'Umrahmt jeden Hauptzweig farbig', ''],
  ['outline', 'Gliederung', 'Seitenleiste mit allen Themen als Liste', ''],
  ['tidy', 'Automatisch anordnen', 'Setzt alle verschobenen Themen zurück', ''],
  ['share', 'Export', 'Als Bild speichern (PNG oder SVG)', ''],
  ['markdown', 'Markdown', 'Die Mindmap als Text bearbeiten', ''],
];

const keys: [string, string][] = [
  ['<kbd>Tab</kbd>', 'Unterthema anlegen'],
  ['<kbd>Enter</kbd>', 'Nachbarthema anlegen (<kbd>⇧</kbd><kbd>Enter</kbd>: davor)'],
  ['Klick ins Thema', 'Text bearbeiten, Schreibmarke an der Klickstelle'],
  ['Losschreiben · <kbd>F2</kbd>', 'am Ende des gewählten Themas weiterschreiben'],
  ['<kbd>Enter</kbd> / <kbd>Esc</kbd> beim Schreiben', 'übernehmen / verwerfen'],
  ['<kbd>Tab</kbd> beim Schreiben', 'übernehmen und gleich ein Unterthema anlegen'],
  ['<kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd>', 'zwischen Themen wechseln · <kbd>⇧</kbd><kbd>Tab</kbd>: zum Elternthema'],
  ['<kbd>Leertaste</kbd>', 'Zweig ein- und ausklappen'],
  ['<kbd>⌘</kbd><kbd>Enter</kbd>', 'Aufgabe als erledigt markieren'],
  ['<kbd>⌘</kbd><kbd>↑</kbd> / <kbd>⌘</kbd><kbd>↓</kbd>', 'Thema in der Reihenfolge nach oben/unten'],
  ['<kbd>Entf</kbd> / <kbd>⌫</kbd>', 'gewähltes Element löschen (Thema, Textbox, Umrandung oder Querverbindung)'],
  ['<kbd>⇧</kbd> Klick · <kbd>⌘</kbd> Klick', 'weiteres Element zur Auswahl hinzufügen oder abwählen'],
  ['<kbd>⇧</kbd> + Ziehen auf freier Fläche', 'Auswahlrechteck um mehrere Elemente'],
  ['Rechtsklick auf ein Element', 'Farbe & Deckkraft'],
  ['<kbd>⌘</kbd><kbd>G</kbd> · <kbd>⇧</kbd><kbd>⌘</kbd><kbd>G</kbd>', 'umranden · Umrandung entfernen (die Elemente bleiben)'],
  ['<kbd>⇧</kbd><kbd>Enter</kbd> beim Schreiben eines Themas', 'weiterer Stichpunkt der Erklärung'],
  ['<kbd>Esc</kbd> beim Verbinden oder Anheften', 'abbrechen'],
  ['Doppelklick auf Beschriftung oder Titel', 'Querverbindung bzw. Umrandung umbenennen'],
  ['<kbd>⌘</kbd><kbd>Z</kbd> · <kbd>⇧</kbd><kbd>⌘</kbd><kbd>Z</kbd>', 'rückgängig · wiederholen'],
  ['<kbd>⌘</kbd><kbd>C</kbd> <kbd>X</kbd> <kbd>V</kbd>', 'Zweige kopieren, ausschneiden, einfügen (als Liste)'],
  ['<kbd>⌘</kbd> + Mausrad · Zwei Finger', 'zoomen · Fläche verschieben'],
  ['Doppelklick auf freie Fläche', 'zusätzliche Mindmap auf derselben Seite'],
  ['<kbd>⇧</kbd> + Doppelklick auf freie Fläche', 'Textbox für Bemerkungen anlegen'],
  ['<kbd>Esc</kbd> / <kbd>⌘</kbd><kbd>Enter</kbd> in der Textbox', 'Schreiben beenden (<kbd>Enter</kbd> macht dort eine neue Zeile)'],
  ['<kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> bei gewählter Textbox', 'Textbox verschieben (mit <kbd>⇧</kbd> in größeren Schritten)'],
  ['<kbd>⌘</kbd><kbd>B</kbd> · <kbd>⌘</kbd><kbd>I</kbd>', 'fett · kursiv (beim Schreiben für den markierten Text, sonst für den ganzen Text)'],
  ['<kbd>⇧</kbd><kbd>⌘</kbd><kbd>X</kbd> · <kbd>⇧</kbd><kbd>⌘</kbd><kbd>H</kbd>', 'beim Schreiben: durchgestrichen · markiert'],
  ['<kbd>⌘</kbd><kbd>K</kbd>', 'beim Schreiben: Weblink einfügen'],
  ['<kbd>Esc</kbd> bei offener Hilfekarte', 'Hilfekarte schließen'],
];

const body = `
${cover({
  kicker: 'Benutzerhandbuch',
  title: 'Gedanken ordnen mit <span>Mindmap Notes</span>',
  sub: 'Alles, was du für deine Mindmaps in Obsidian brauchst: anlegen, schreiben, verschieben, gestalten, teilen – mit vielen Bildern und allen Tastenkürzeln.',
  artName: 'manual-cover',
  meta: `<b>Version ${VERSION}</b> · für Obsidian ab 1.5 · Mac, Windows, iPad`,
})}

<section class="chapter">
  <p class="kicker">Inhalt</p>
  <h1 class="title">Was dich erwartet</h1>
  <div class="toc">
    <a><span class="no">1</span><span class="tt">Die Idee: Notiz und Mindmap in einem</span><span class="ds">Markdown ↔ Mindmap</span></a>
    <a><span class="no">2</span><span class="tt">Die Oberfläche im Überblick</span><span class="ds">Werkzeugleiste, Hilfe, Sprache, Name, Fläche, Zoom</span></a>
    <a><span class="no">3</span><span class="tt">Die erste Mindmap</span><span class="ds">anlegen, Themen hinzufügen, umbenennen</span></a>
    <a><span class="no">4</span><span class="tt">Texte schreiben und gestalten</span><span class="ds">bearbeiten, Formatleiste, Größe, Textfarbe</span></a>
    <a><span class="no">5</span><span class="tt">Themen verschieben und ordnen</span><span class="ds">frei platzieren, umhängen, sortieren</span></a>
    <a><span class="no">6</span><span class="tt">Gestalten</span><span class="ds">Stilvorlagen, Farbe & Deckkraft, Paletten</span></a>
    <a><span class="no">7</span><span class="tt">Den Überblick behalten</span><span class="ds">Einklappen, Autofokus, Gliederung, Zoom</span></a>
    <a><span class="no">8</span><span class="tt">Aufgaben, Notizen und Links</span><span class="ds">Checkboxen, Notizen, Bilder</span></a>
    <a><span class="no">9</span><span class="tt">Textboxen für Bemerkungen</span><span class="ds">frei oder an ein Thema geheftet</span></a>
    <a><span class="no">10</span><span class="tt">Auswählen und umranden</span><span class="ds">Leiste am Element, Mehrfachauswahl, Umrandungen</span></a>
    <a><span class="no">11</span><span class="tt">Lernen mit der Mindmap</span><span class="ds">Begriff :: Erklärung, Querverbindungen</span></a>
    <a><span class="no">12</span><span class="tt">Die Mindmap als Text</span><span class="ds">Markdown-Ansicht, Schreibweisen</span></a>
    <a><span class="no">13</span><span class="tt">Exportieren und teilen</span><span class="ds">PNG, SVG, PDF</span></a>
    <a><span class="no">14</span><span class="tt">Alle Tastenkürzel</span><span class="ds">zum Nachschlagen</span></a>
    <a><span class="no">15</span><span class="tt">Fragen und Tipps</span><span class="ds">wenn etwas anders aussieht</span></a>
  </div>
  ${note('tip', 'Tastenkürzel auf Windows', '<p>Im Handbuch stehen die Mac-Tasten. Unter Windows nimmst du <kbd>Strg</kbd> statt <kbd>⌘</kbd> und <kbd>Alt</kbd> statt <kbd>⌥</kbd>.</p>')}
</section>

<section class="chapter">
  <p class="kicker">Kapitel 1</p>
  <h1 class="title">Die Idee: Notiz und Mindmap in einem</h1>
  ${art('manual-markdown', 'wide')}
  <p class="lead">Eine Mindmap ist bei Mindmap Notes nichts anderes als eine Obsidian-Notiz. Jede Überschrift und jeder Listenpunkt wird zu einem Thema, und jede Änderung in der Mindmap landet sofort wieder als sauberer Text in der Notiz.</p>
  <div class="grid2">
    <div><h3 style="margin-top:0">Die Notiz …</h3>
<pre><span class="h"># Urlaubsplanung</span>      <span class="k">← Hauptthema</span>

<span class="h">## Reiseziel</span>          <span class="k">← Hauptzweig</span>
- Portugal
	- Lissabon            <span class="k">← Unterthema</span>
- [[Norwegen]]        <span class="k">← Link</span>

<span class="h">## Packliste</span>
- [x] Reisepass       <span class="k">← erledigt</span>
- [ ] Sonnencreme</pre></div>
    <div><h3 style="margin-top:0">… und die Mindmap dazu</h3>
      ${shot('overview', [828, 268, 362, 240], '', [], [1400, 820])}
      <p class="small muted">Ausschnitt: der Zweig „Reiseziel“ mit Unterthemen.</p></div>
  </div>
  <h2>Was das für dich bedeutet</h2>
  <ul>
    <li><strong>Nichts geht verloren:</strong> Deine Mindmaps sind normale Textdateien. Du kannst sie in jeder App lesen, durchsuchen und sichern.</li>
    <li><strong>Beide Richtungen:</strong> Schreibst du eine Gliederung als Notiz, kannst du sie sofort als Mindmap ansehen und umgekehrt.</li>
    <li><strong>Obsidian-Funktionen bleiben:</strong> Links zu anderen Notizen, Tags, Bilder und Suche funktionieren wie gewohnt.</li>
  </ul>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 2</p>
  <h1 class="title">Die Oberfläche im Überblick</h1>
  ${shot('overview', [0, 0, 1400, 733], '', [
    [246, 16, '1'], [200, 66, '2'], [590, 398, '3'], [846, 488, '4'], [1222, 680, '5'],
  ], [1400, 820])}
  <div class="legend">
    <div><span class="callout">1</span><span><b>Werkzeugleiste</b>: alle Befehle, Erklärung unten</span></div>
    <div><span class="callout">2</span><span><b>Name der Mindmap</b>: klicken zum Umbenennen</span></div>
    <div><span class="callout">3</span><span><b>Hauptthema</b>: die Mitte deiner Mindmap</span></div>
    <div><span class="callout">4</span><span><b>Zweige und Themen</b>: jeder Zweig hat seine Farbe</span></div>
    <div><span class="callout">5</span><span><b>Zoom</b>: kleiner, Prozent (Klick = 100 %), größer, alles einpassen</span></div>
  </div>
  <h2>Die Werkzeugleiste</h2>
  <p>Fährst du mit der Maus über einen Knopf, erscheint nach kurzer Zeit ein Hinweis mit dem passenden Tastenkürzel. Ausgegraute Knöpfe brauchen ein ausgewähltes Thema. Farbe & Deckkraft, Textformat, Umranden und Löschen wirken auch auf Textboxen, Löschen außerdem auf Umrandungen und Querverbindungen. Ausführliche Erklärungen mit Bildern liefert die eingebaute Hilfe (übernächste Seite).</p>
  ${shot('tip', [150, 0, 560, 110], '<b>Hinweis beim Überfahren</b>: Name des Befehls und Tastenkürzel.', [], [1400, 820], '70%')}
  ${note('tip', 'Schmales Fenster?', '<p>Ist das Fenster schmal, zeigt die Werkzeugleiste nur noch Symbole. Die Hinweise beim Überfahren helfen dir dann weiter.</p>')}
</section>

<section class="chapter">
  <p class="kicker">Kapitel 2 · Fortsetzung</p>
  <h2 style="margin-top:0">Alle Knöpfe der Werkzeugleiste</h2>
  <table class="tight">
    <tr><th></th><th style="width:26%">Knopf</th><th>Was er tut</th><th style="width:20%">Taste</th></tr>
    ${toolbarRows.map(([ic, name, what, key, primary]) => `<tr><td class="icon">${tbIcon(ic, !!primary)}</td><td><b>${name}</b></td><td>${what}</td><td class="muted">${key}</td></tr>`).join('')}
  </table>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 2 · Fortsetzung</p>
  <h2 style="margin-top:0">Hilfe direkt in der Mindmap</h2>
  <p>Fährst du mit der Maus über ein Bedienelement, erscheint an seiner Ecke ein kleines blaues <b>i</b>. Fährst du weiter auf das <b>i</b>, öffnet sich eine Karte: eine kleine bewegte Grafik zeigt, was der Befehl tut, darunter stehen eine kurze Erklärung, die Schritte und die passenden Tastenkürzel. Ist ein Knopf gerade ausgegraut, sagt dir die Karte auch, was er braucht, zum Beispiel ein gewähltes Thema. Solange die Maus woanders ist, bleiben die Symbole unsichtbar und stören nicht.</p>
  ${shot('help', [80, 0, 1000, 440], '<b>Hilfekarte</b> zum Knopf „Querverbindung“.', [
    [669, 19, '1'], [528, 74, '2'], [1062, 372, '3'],
  ], [1400, 820], '86%')}
  <div class="legend">
    <div><span class="callout">1</span><span><b>Info-Symbol</b>: erscheint am Knopf unter der Maus</span></div>
    <div><span class="callout">2</span><span><b>Hilfekarte</b> mit Grafik, Erklärung, Schritten und Tasten</span></div>
    <div><span class="callout">3</span><span><b>Leiste am Element</b>: hat ebenfalls ein Info-Symbol</span></div>
    <div><span class="callout">+</span><span>Auch <b>Name</b>, <b>Zoom</b>, <b>Formatleiste</b> und Sub-Mindmap-Pfad haben eines</span></div>
  </div>
  <div class="grid2" style="margin-top:3mm">
    <div>
      <h3 style="margin-top:0">So bedienst du die Hilfe</h3>
      <ul>
        <li>Maus über ein Bedienelement: das <b>i</b> erscheint. <b>Auf das i fahren</b> zeigt die Karte, Wegfahren schließt sie wieder.</li>
        <li><b>Klick</b> auf das <b>i</b> hält die Karte offen, damit du in Ruhe lesen kannst. <kbd>Esc</kbd> oder ein Klick daneben schließt sie.</li>
        <li><b>Bedienung</b> unten links fasst alle Mausgriffe und wichtigen Tasten auf einer Karte zusammen.</li>
        <li>Das <b>?</b> unten links schaltet die Hilfe aus und ein (wird gemerkt). Beim Einschalten leuchten alle Info-Symbole kurz auf.</li>
        <li>Auf dem <b>iPad</b> sind alle Info-Symbole immer sichtbar.</li>
      </ul>
    </div>
    ${shot('helpbasics', [0, 95, 420, 640], '<b>Bedienung</b>: Maus und Tastatur auf einen Blick.', [], [1400, 820], '64%')}
  </div>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 2 · Fortsetzung</p>
  <h2 style="margin-top:0">Deutsch oder Englisch</h2>
  <p>Mindmap Notes spricht Deutsch und Englisch. Der Umschalter <b>DE | EN</b> sitzt unten links neben „Bedienung“. Ein Klick wechselt die Sprache sofort: Werkzeugleiste, Hinweise, Menüs, Meldungen, die Namen der Stilvorlagen und alle Hilfekarten samt ihrer Grafiken.</p>
  ${shot('helplang', [0, 0, 1400, 733], '<b>Englische Oberfläche</b> mit der Hilfekarte zum Sprachumschalter (unten links).', [
    [112, 34, '1'], [224, 688, '2'], [330, 392, '3'],
  ], [1400, 820])}
  <div class="legend">
    <div><span class="callout">1</span><span><b>Werkzeugleiste</b> auf Englisch: Subtopic, Sibling, Text box …</span></div>
    <div><span class="callout">2</span><span><b>DE | EN</b>: die hervorgehobene Sprache ist aktiv</span></div>
    <div><span class="callout">3</span><span>Auch die <b>Hilfekarten</b> wechseln die Sprache</span></div>
  </div>
  <div class="grid2" style="margin-top:4mm">
    <div>
      <h3 style="margin-top:0">Gut zu wissen</h3>
      <ul>
        <li><b>Deine Inhalte bleiben, wie sie sind.</b> Nur die Bedienoberfläche wechselt die Sprache, Themen und Notizen nicht.</li>
        <li>Die Wahl gilt für <b>alle Mindmaps</b> und bleibt gespeichert.</li>
        <li>Beim ersten Start richtet sich Mindmap Notes nach der Sprache von Obsidian.</li>
      </ul>
    </div>
    <div>
      <h3 style="margin-top:0">In den Einstellungen</h3>
      <p>Unter Einstellungen → Mindmap Notes → <span class="ui">Sprache / Language</span> stellst du die Sprache ebenfalls ein. Die Namen der Befehle in der Befehlspalette und im Kontextmenü übernehmen die neue Sprache nach einem Neustart von Obsidian.</p>
    </div>
  </div>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 3</p>
  <h1 class="title">Die erste Mindmap</h1>
  <div class="steps">
    <div class="step"><h3>Mindmap anlegen</h3><p>Klicke links in Obsidian auf das Mindmap-Symbol ${tbIcon('mindmap')} oder wähle in der Befehlspalette (<kbd>⌘</kbd><kbd>P</kbd>) <span class="ui">Neue Mindmap erstellen</span>. Obsidian fragt nach einem Namen. Vorgeschlagen ist „Mindmap“, du kannst einfach drüberschreiben. Der Name wird auch zum Hauptthema.</p></div>
    <div class="step"><h3>Unterthemen hinzufügen</h3><p>Das Hauptthema ist ausgewählt. Drücke <kbd>Tab</kbd>, tippe den Text und drücke <kbd>Enter</kbd>. Ein weiteres <kbd>Enter</kbd> legt gleich das nächste Thema auf derselben Ebene an.</p></div>
    <div class="step"><h3>Tiefer gliedern</h3><p>Mit <kbd>Tab</kbd> statt <kbd>Enter</kbd> beendest du die Eingabe und legst sofort ein Unterthema an. So schreibst du eine ganze Mindmap, ohne die Maus anzufassen.</p></div>
    <div class="step"><h3>Umbenennen</h3><p>Klicke oben links auf den <strong>Namen der Mindmap</strong>, ändere ihn und drücke <kbd>Enter</kbd>. Die Datei wird umbenannt, und Links auf sie in deinem Vault werden angepasst.</p></div>
  </div>
  <div class="grid2">
    ${shot('empty', [250, 0, 900, 480], '<b>Neu angelegt:</b> nur das Hauptthema.')}
    ${shot('overview', [200, 230, 1000, 380], '<b>Nach wenigen Minuten:</b> fünf Zweige mit Unterthemen.')}
  </div>
  ${note('tip', 'Mehrere Mindmaps auf einer Seite', '<p>Ein <strong>Doppelklick auf eine freie Stelle</strong> legt dort ein weiteres Hauptthema an. In der Notiz entsteht dafür eine neue Überschrift erster Ebene.</p>')}
</section>

<section class="chapter">
  <p class="kicker">Kapitel 4</p>
  <h1 class="title">Texte schreiben und gestalten</h1>
  <p class="lead">Klicke einfach in ein Thema, um seinen Text zu ändern. Die Schreibmarke steht genau dort, wo du geklickt hast. Der vorhandene Text bleibt erhalten.</p>
  <div class="grid2">
    ${shot('edit', [835, 425, 400, 150], '<b>Bearbeiten:</b> blauer Rahmen, Schreibmarke im Text, darüber die Formatleiste, darunter die Leiste am Thema.')}
    <div>
      <ul>
        <li><kbd>Enter</kbd> übernimmt die Änderung, <kbd>Esc</kbd> verwirft sie.</li>
        <li>Ist ein Thema nur ausgewählt (zum Beispiel mit den Pfeiltasten), schreibst du mit jedem Tastendruck <strong>am Ende</strong> weiter. <kbd>F2</kbd> tut dasselbe.</li>
        <li>Ein Klick mit Ziehen <strong>verschiebt</strong> das Thema, statt es zu bearbeiten (Kapitel 5).</li>
      </ul>
    </div>
  </div>
  <h2>Formatierung im Thema</h2>
  <p>Themen verstehen die üblichen Markdown-Zeichen. Beim Bearbeiten siehst du die Zeichen, danach die Formatierung. Du musst die Zeichen aber nicht selbst tippen: Die Formatleiste und das Menü <span class="ui">Textformat</span> setzen sie für dich (nächste Seite).</p>
  <table>
    <tr><th style="width:36%">Du schreibst</th><th>Du siehst</th></tr>
    <tr><td><code>**600 €**</code></td><td><b>600 €</b> (fett)</td></tr>
    <tr><td><code>*wichtig*</code></td><td><i>wichtig</i> (kursiv)</td></tr>
    <tr><td><code>==ausprobieren==</code></td><td><span style="background:#ffe08a;padding:0 2px;border-radius:2px">ausprobieren</span> (markiert)</td></tr>
    <tr><td><code>[[Norwegen]]</code></td><td>Link auf deine Notiz „Norwegen“ (Klick öffnet sie, mit <kbd>⌘</kbd> im neuen Tab)</td></tr>
    <tr><td><code>[Wetter](https://…)</code></td><td>Link auf eine Webseite</td></tr>
    <tr><td><code>#reise</code></td><td><span style="color:#1f9fb2">#reise</span> (Tag, wie in Obsidian)</td></tr>
    <tr><td><code>![[foto.jpg]]</code></td><td>das Bild aus deinem Vault direkt im Thema</td></tr>
    <tr><td>Emojis 🏖️ ✈️</td><td>als Symbole</td></tr>
  </table>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 4 · Fortsetzung</p>
  <h2 style="margin-top:0">Die Formatleiste beim Schreiben</h2>
  <p>Sobald du in einem Thema oder einer Textbox schreibst, erscheint direkt darüber eine kleine Leiste. Markiere ein Wort und klicke auf einen Knopf: Die Markdown-Zeichen werden um die Markierung gesetzt. Ein zweiter Klick nimmt die Formatierung wieder weg. Ohne Markierung setzt der Knopf nur die Zeichen, und du schreibst dazwischen weiter.</p>
  <div class="grid2">
    ${shot('textedit', [900, 110, 400, 240], '<b>Formatleiste</b> über einer Textbox, „Budget“ ist markiert.')}
    <table>
      <tr><th style="width:24%">Knopf</th><th>Wirkung</th><th style="width:26%">Taste</th></tr>
      <tr><td><b>B</b></td><td>fett</td><td class="muted">⌘ B</td></tr>
      <tr><td><i>I</i></td><td>kursiv</td><td class="muted">⌘ I</td></tr>
      <tr><td><s>S</s></td><td>durchgestrichen</td><td class="muted">⇧ ⌘ X</td></tr>
      <tr><td><span style="background:#ffe066;padding:0 3px;border-radius:2px">ab</span></td><td>markiert</td><td class="muted">⇧ ⌘ H</td></tr>
      <tr><td class="icon">${tbIcon('code')}</td><td>Code</td><td></td></tr>
      <tr><td class="icon">${tbIcon('link')}</td><td>Weblink, danach die Adresse eintippen</td><td class="muted">⌘ K</td></tr>
      <tr><td class="icon">${tbIcon('wikilink')}</td><td>Link auf eine Notiz <code>[[…]]</code></td><td></td></tr>
      <tr><td class="icon">${tbIcon('list')}</td><td>Aufzählung (nur in Textboxen)</td><td></td></tr>
    </table>
  </div>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 4 · Fortsetzung</p>
  <h2 style="margin-top:0">Schriftgröße und Textfarbe</h2>
  <p>Wähle ein Thema oder eine Textbox und klicke in der Werkzeugleiste auf ${tbIcon('format')} <span class="ui">Textformat</span>. Dort findest du dieselben Auszeichnungen wie in der Formatleiste. Sie wirken hier auf den <strong>ganzen Text</strong>, solange du nicht gerade schreibst. Darunter stellst du ein:</p>
  <div class="grid2">
    <div>
      <ul>
        <li><strong>Schriftgröße:</strong> klein, normal, groß oder sehr groß. „Normal“ ist die Größe, die zur Ebene des Themas passt.</li>
        <li><strong>Textfarbe:</strong> zwölf gut lesbare Farben. <strong>A</strong> nimmt wieder die Farbe der Stilvorlage.</li>
        <li>Das Menü bleibt offen. So kannst du mehrere Dinge nacheinander ändern.</li>
      </ul>
      ${note('tip', 'Farbe oder Textfarbe?', `<p>${tbIcon('palette')} <span class="ui">Farbe & Deckkraft</span> färbt Rahmen und Hintergrund, bei Themen auch Linie und Unterthemen. Die <strong>Textfarbe</strong> ändert nur die Schrift eines einzelnen Themas.</p>`)}
    </div>
    ${shot('formatnode', [520, 40, 480, 360], '<b>Textformat</b> für das Thema „Reiseziel“: groß und blau.')}
  </div>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 5</p>
  <h1 class="title">Themen verschieben und ordnen</h1>
  ${art('manual-move', 'side')}
  <p class="lead">Mindmap Notes ordnet alles automatisch übersichtlich an. Trotzdem kannst du jedes Thema mit der Maus frei platzieren.</p>
  <h3>Frei verschieben</h3>
  <p>Ziehe ein Thema an eine beliebige Stelle. Seine Unterthemen wandern mit. Ziehst du einen Zweig auf die andere Seite des Hauptthemas, wachsen seine Unterthemen in die neue Richtung.</p>
  <h3>Umhängen</h3>
  <p>Lass ein Thema <strong>auf einem anderen Thema</strong> los. Es wird dessen Unterthema, das Ziel leuchtet dabei auf.</p>
  <h3>Reihenfolge ändern</h3>
  <p>Halte beim Loslassen <kbd>⌥</kbd> gedrückt, um ein Thema zwischen seinen Geschwistern einzusortieren. Ohne Maus geht das mit <kbd>⌘</kbd><kbd>↑</kbd> und <kbd>⌘</kbd><kbd>↓</kbd>.</p>
  <h3>Alles wieder ordnen</h3>
  <p>Der Knopf ${tbIcon('tidy')} <span class="ui">Automatisch anordnen</span> setzt alle verschobenen Themen zurück an ihren Platz.</p>
  <div class="clear"></div>
  ${shot('moved', [180, 210, 1000, 470], '<b>Frei verschoben:</b> Der Zweig „Budget“ wurde nach unten gezogen, seine Unterthemen sind mitgewandert.')}
  ${note('tip', 'Die Fläche verschieben', '<p>Ziehe an einer freien Stelle oder scrolle mit zwei Fingern auf dem Trackpad.</p>')}
</section>

<section class="chapter">
  <p class="kicker">Kapitel 6</p>
  <h1 class="title">Gestalten</h1>
  <h2 style="margin-top:2mm">17 Stilvorlagen</h2>
  <p>Klicke auf den Knopf mit den drei Farbpunkten (er zeigt den Namen der aktuellen Vorlage). Es öffnet sich eine Galerie mit einer Vorschau jeder Vorlage, getrennt nach <strong>hell</strong> und <strong>dunkel</strong>. Die Vorlage <strong>Obsidian</strong> passt sich automatisch dem hellen oder dunklen Design von Obsidian an.</p>
  ${shot('gallery', [808, 50, 492, 545], '<b>Galerie der Stilvorlagen</b>: Klick auf eine Vorschau wechselt sofort.', [], [1400, 900], '62%')}
  <div class="grid2" style="margin-top:2mm">
    ${shot('night', [210, 230, 980, 380], '<b>Nacht</b>, eine der dunklen Vorlagen.')}
    ${shot('capsule', [210, 230, 980, 380], '<b>Kapsel</b> mit runden Themen.')}
  </div>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 6 · Fortsetzung</p>
  <h2 style="margin-top:0">Farbe & Deckkraft eines Elements</h2>
  <div class="grid2">
    <div>
      <p>Klicke mit der <strong>rechten Maustaste</strong> auf ein Thema, eine Textbox oder eine Umrandung. Oder wähle das Element und klicke auf ${tbIcon('palette')} <span class="ui">Farbe & Deckkraft</span> (in der Werkzeugleiste oder auf den Farbpunkt in der Leiste am Element).</p>
      <ul>
        <li><strong>Rahmen:</strong> Bei Themen färbt er auch die Linie und alle Unterthemen.</li>
        <li><strong>Hintergrund:</strong> Füllfarbe des Elements. Auf dunklem Grund wird die Schrift automatisch hell.</li>
        <li><strong>Deckkraft:</strong> 100 % ist deckend, 0 % lässt nur den Rahmen stehen.</li>
        <li><strong>A</strong> stellt die Farbe der Stilvorlage wieder her, der bunte Punkt öffnet eine freie Farbauswahl.</li>
      </ul>
      <p>Sind mehrere Elemente gewählt (Kapitel 10), gilt die Farbe für alle zugleich.</p>
    </div>
    ${shot('style', [770, 130, 420, 410], '<b>Farbe & Deckkraft</b> per Rechtsklick auf „Budget“.')}
  </div>
  <h2>Farbpalette & Transparenz</h2>
  <div class="grid2">
    ${shot('palette', [960, 52, 360, 425], '<b>Farbpalette & Transparenz</b> mit zwei gespeicherten Vorlagen.', [], [1400, 900])}
    <div>
      <p>${tbIcon('swatches')} neben der Stilvorlage ändert die Farben der <strong>ganzen Mindmap</strong>:</p>
      <ul>
        <li><strong>Zweigfarben:</strong> Klick auf eine Farbe ändert sie, <strong>+</strong> fügt eine hinzu. Die Hauptthemen bekommen die Farben der Reihe nach.</li>
        <li><strong>Deckkraft der Hintergründe:</strong> gilt für alle Themen und Textboxen.</li>
        <li><strong>Vorlagen:</strong> Namen eintippen und <span class="ui">Speichern</span>. Ein Klick auf eine Vorlage wendet sie auf die geöffnete Mindmap an, der Papierkorb (zweimal klicken) löscht sie.</li>
      </ul>
      <p class="small muted">Gespeicherte Vorlagen stehen in jeder Mindmap zur Verfügung. Umbenennen und löschen kannst du sie auch unter Einstellungen → Mindmap Notes → Eigene Farbpaletten.</p>
    </div>
  </div>
</section>

<section class="chapter cont">
  <div class="grid2">
    <div>
      <h2 style="margin-top:0">Zweige umrahmen</h2>
      <p>${tbIcon('borders')} <span class="ui">Rahmen</span> zeichnet um jeden Hauptzweig eine zarte farbige Fläche. So siehst du auf einen Blick, was zusammengehört.</p>
      <p>Möchtest du nur einzelne Themen zusammenfassen, auch über Zweige hinweg, nimm stattdessen eine <strong>Umrandung</strong> (Kapitel 10).</p>
    </div>
    ${shot('borders', [210, 230, 980, 380], '<b>Rahmen</b> in der Vorlage „Pastell“.')}
  </div>
  ${art('manual-styles', 'wide')}
  <p class="small muted">Die Schrift wird mit jeder Ebene etwas kleiner: Hauptthema groß, Hauptzweige kräftig, Unterthemen zurückhaltend.</p>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 7</p>
  <h1 class="title">Den Überblick behalten</h1>
  <div class="grid2">
    <div>
      <h3 style="margin-top:0">Einklappen</h3>
      <p>Am Ende jedes Zweigs sitzt ein kleiner Knopf. Ein Klick darauf oder die <kbd>Leertaste</kbd> klappt den Zweig zu. Die Zahl zeigt, wie viele Themen darin verborgen sind.</p>
      <h3>Autofokus</h3>
      <p>${tbIcon('focus')} blendet alles außer dem gewählten Zweig sanft ab. Ideal für Präsentationen oder wenn die Mindmap groß wird.</p>
    </div>
    ${shot('focus', [210, 230, 980, 400], '<b>Autofokus</b> auf den Zweig „Reiseziel“.')}
  </div>
  <div class="grid2">
    ${shot('outline', [880, 0, 520, 560], '<b>Gliederung</b> rechts: Klick springt zum Thema, Doppelklick bearbeitet.')}
    <div>
      <h3 style="margin-top:0">Gliederung</h3>
      <p>${tbIcon('outline')} öffnet rechts eine Seitenleiste mit allen Themen als eingerückte Liste. Erledigte Aufgaben sind durchgestrichen. Darunter stehen Erklärungen, Textboxen, Umrandungen und Querverbindungen.</p>
      <h3>Zoomen</h3>
      <p>Unten rechts: ${tbIcon('zoom-out')} kleiner, Klick auf die Prozentzahl = 100 %, ${tbIcon('zoom-in')} größer und ${tbIcon('fit')} alles einpassen. Alternativ <kbd>⌘</kbd> + Mausrad oder mit zwei Fingern auf dem Trackpad aufziehen.</p>
    </div>
  </div>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 8</p>
  <h1 class="title">Aufgaben, Notizen und Links</h1>
  <h2 style="margin-top:2mm">Aufgaben abhaken</h2>
  <p>${tbIcon('check')} <span class="ui">Checkbox</span> macht aus einem Thema eine Aufgabe. Ein Klick auf das Kästchen oder <kbd>⌘</kbd><kbd>Enter</kbd> hakt sie ab, das Thema wird durchgestrichen. In der Notiz steht dann <code>- [x]</code>.</p>
  ${shot('overview', [240, 460, 720, 140], '<b>Packliste</b> mit einer erledigten und zwei offenen Aufgaben.', [], [1400, 820], '80%')}
  <h2>Notizen zu einem Thema</h2>
  <p>Manchmal braucht ein Thema mehr als ein paar Worte. Wähle es und klicke auf ${tbIcon('note')} <span class="ui">Notiz</span>. Im Feld kannst du beliebig viel Text schreiben, auch Markdown. Themen mit Notiz tragen das Zeichen <b>¶</b>.</p>
  ${shot('note', [420, 0, 640, 330], '<b>Notiz-Feld</b> zum Thema „Ideen“.', [], [1400, 820], '75%')}
  ${note('tip', 'Links zu anderen Notizen', '<p>Schreibe <code>[[Name der Notiz]]</code> in ein Thema. Ein Klick öffnet die Notiz in Obsidian. Mit <kbd>⌘</kbd>-Klick öffnet sie sich in einem neuen Tab.</p>')}
</section>

<section class="chapter">
  <p class="kicker">Kapitel 9</p>
  <h1 class="title">Textboxen für Bemerkungen</h1>
  <p class="lead">Nicht jeder Gedanke ist ein Thema. Für Hinweise, Erklärungen oder offene Fragen legst du eine <strong>Textbox</strong> an. Sie steht frei auf der Fläche, gehört zu keinem Zweig und darf so viel Text enthalten, wie du möchtest.</p>
  ${shot('textbox', [200, 140, 1060, 460], '<b>Textbox</b> rechts oben neben der Mindmap, gerade ausgewählt.')}
  <div class="steps">
    <div class="step"><h3>Anlegen</h3><p>Klicke in der Werkzeugleiste auf ${tbIcon('textbox')} <span class="ui">Textbox</span>. Sie erscheint in der Mitte des Fensters. Schneller geht es mit <kbd>⇧</kbd> + <strong>Doppelklick</strong> auf eine freie Stelle: Dann entsteht sie genau dort.</p></div>
    <div class="step"><h3>Schreiben</h3><p>Tippe einfach los. <kbd>Enter</kbd> beginnt eine neue Zeile. Mit <kbd>Esc</kbd>, <kbd>⌘</kbd><kbd>Enter</kbd> oder einem Klick daneben bist du fertig. Bleibt eine Textbox leer, verschwindet sie wieder.</p></div>
    <div class="step"><h3>Verschieben und Breite ändern</h3><p>Ziehe die Textbox an die gewünschte Stelle. Am <strong>rechten Rand</strong> erscheint ein kleiner Griff: Damit machst du sie breiter oder schmaler. Die Höhe passt sich dem Text an. Eine ausgewählte Textbox verschiebst du auch mit den Pfeiltasten.</p></div>
    <div class="step"><h3>Ändern und löschen</h3><p>Ein Klick in die Textbox bearbeitet den Text, die Schreibmarke steht an der Klickstelle. Gelöscht wird sie mit ${tbIcon('trash')} <span class="ui">Löschen</span> oder <kbd>Entf</kbd>, wenn sie nur ausgewählt ist.</p></div>
  </div>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 9 · Fortsetzung</p>
  <h2 style="margin-top:0">Was in eine Textbox passt</h2>
  <p>Neben den Auszeichnungen aus Kapitel 4 versteht eine Textbox ein paar Zeilenanfänge:</p>
  <table>
    <tr><th style="width:36%">Du schreibst am Zeilenanfang</th><th>Du siehst</th></tr>
    <tr><td><code># Bemerkung</code></td><td><b>Zwischenüberschrift</b></td></tr>
    <tr><td><code>- Angebote vergleichen</code></td><td>• Aufzählungspunkt (mit <kbd>Tab</kbd> einrücken, mit <kbd>⇧</kbd><kbd>Tab</kbd> ausrücken)</td></tr>
    <tr><td><code>- [ ] Rückruf</code></td><td>☐ Punkt zum Abhaken, <code>- [x]</code> zeigt ihn erledigt</td></tr>
    <tr><td>Leerzeile</td><td>kleiner Abstand zwischen Absätzen</td></tr>
  </table>
  <h2>Aussehen der Textbox</h2>
  <div class="grid2">
    <div>
      <p>Wähle die Textbox und öffne ${tbIcon('format')} <span class="ui">Textformat</span>. Zusätzlich zu Schriftgröße und Textfarbe gibt es hier:</p>
      <ul>
        <li><strong>Ausrichtung:</strong> links, zentriert oder rechts.</li>
        <li><strong>Darstellung:</strong> <em>Zettel</em> (farbig hinterlegt wie eine Haftnotiz), <em>Rahmen</em> (farbige Umrandung) oder <em>Nur Text</em> (ohne Hintergrund, zum Beschriften der Fläche).</li>
      </ul>
      <p>Die Farbe der Textbox wählst du mit ${tbIcon('palette')} <span class="ui">Farbe & Deckkraft</span> oder per Rechtsklick. Ohne eigene Farbe nimmt sie die Zettelfarbe der Stilvorlage. Jede der 17 Vorlagen hat eine passende, in der Galerie unten rechts in jeder Vorschau zu sehen.</p>
    </div>
    ${shot('format', [520, 40, 720, 300], '<b>Textformat</b> für eine Textbox mit Ausrichtung und Darstellung.')}
  </div>
  ${note('tip', 'Textboxen finden', `<p>In der ${tbIcon('outline')} <span class="ui">Gliederung</span> stehen alle Textboxen unter den Themen. Ein Klick springt hin. Beim Export als PNG oder SVG sind sie mit dabei, samt Formatierung.</p>`)}
</section>

<section class="chapter">
  <p class="kicker">Kapitel 9 · Fortsetzung</p>
  <h2 style="margin-top:0">Eine Bemerkung an ein Thema heften</h2>
  <div class="grid2">
    <div>
      <p>Gehört eine Bemerkung zu einem bestimmten Thema, heftest du sie daran. Sie wandert dann mit, wenn du das Thema verschiebst, und verschwindet, wenn du seinen Zweig einklappst.</p>
      <ul>
        <li><strong>Neue Bemerkung:</strong> Thema wählen und in der Leiste am Thema auf ${tbIcon('note-pin')} <span class="ui">Bemerkung anheften</span> klicken.</li>
        <li><strong>Vorhandene Textbox:</strong> Textbox wählen, auf die Stecknadel ${tbIcon('pin')} klicken und danach das Thema anklicken. <kbd>Esc</kbd> bricht ab.</li>
        <li><strong>Lösen:</strong> die durchgestrichene Nadel ${tbIcon('unpin')} in der Leiste.</li>
      </ul>
      <p>Eine gepunktete Linie zeigt, zu welchem Thema die Bemerkung gehört. Du kannst sie trotzdem frei neben dem Thema platzieren.</p>
    </div>
    ${shot('anchored', [790, 270, 450, 360], '<b>Angeheftete Bemerkung</b> am Thema „Budget“.')}
  </div>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 10</p>
  <h1 class="title">Auswählen und umranden</h1>
  <h2 style="margin-top:2mm">Die Leiste am Element</h2>
  <div class="grid2">
    <div>
      <p>Über jedem gewählten Element erscheint eine kleine Leiste mit den Befehlen, die gerade passen. So musst du nicht zur Werkzeugleiste hinauf.</p>
      <table>
        <tr><th style="width:34%">Element</th><th>Knöpfe in der Leiste</th></tr>
        <tr><td><b>Thema</b></td><td>Farbe & Deckkraft, Erklärung, Querverbindung, Bemerkung anheften, Umranden</td></tr>
        <tr><td><b>Textbox</b></td><td>Farbe & Deckkraft, an ein Thema heften oder lösen, Umranden</td></tr>
        <tr><td><b>Umrandung</b></td><td>Farbe & Deckkraft, Titel ändern, Umrandung entfernen</td></tr>
        <tr><td><b>Querverbindung</b></td><td>Beschriftung ändern, Richtung umkehren, löschen</td></tr>
      </table>
    </div>
    ${shot('elbar', [800, 250, 420, 340], '<b>Leiste am Thema</b> „Kroatien“.')}
  </div>
  <h2>Mehrere Elemente wählen</h2>
  <div class="grid2">
    ${shot('multi', [800, 250, 420, 340], '<b>Drei Themen gewählt</b>, die Leiste steht über der ganzen Auswahl.')}
    <div>
      <ul>
        <li><kbd>⇧</kbd> + Klick (oder <kbd>⌘</kbd> + Klick) fügt ein Thema oder eine Textbox zur Auswahl hinzu. Ein zweiter Klick nimmt es wieder heraus.</li>
        <li><kbd>⇧</kbd> + <strong>Ziehen</strong> auf einer freien Stelle zieht ein Rechteck auf. Alles darin wird gewählt.</li>
        <li>Farbe & Deckkraft, Umranden und Löschen wirken dann auf alle gewählten Elemente.</li>
        <li>Sind genau zwei Themen gewählt, verbindet ${tbIcon('relation')} sie direkt mit einer Querverbindung (Kapitel 11).</li>
      </ul>
    </div>
  </div>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 10 · Fortsetzung</p>
  <h2 style="margin-top:0">Umrandungen</h2>
  <div class="grid2">
    <div>
      <p>Eine Umrandung fasst Themen und Textboxen zusammen, die inhaltlich zusammengehören, auch wenn sie in verschiedenen Zweigen stehen.</p>
      <div class="steps">
        <div class="step"><h3>Umranden</h3><p>Elemente wählen und ${tbIcon('group')} <span class="ui">Umranden</span> klicken oder <kbd>⌘</kbd><kbd>G</kbd> drücken.</p></div>
        <div class="step"><h3>Titel eintippen</h3><p>Der Titel steht oben an der Umrandung. Doppelklick darauf ändert ihn.</p></div>
        <div class="step"><h3>Auflösen</h3><p>Umrandung wählen (Klick auf den Titel) und <kbd>⇧</kbd><kbd>⌘</kbd><kbd>G</kbd> oder <kbd>Entf</kbd>. Die Elemente selbst bleiben.</p></div>
      </div>
    </div>
    ${shot('group', [800, 250, 420, 340], '<b>Umrandung „Favoriten“</b> um Norwegen und Kroatien, gewählt.')}
  </div>
  ${note('tip', 'Umrandung = Tag', '<p>Jedes umrandete Thema bekommt in der Notiz den Titel als Tag, zum Beispiel <code>- Kroatien #Favoriten</code>. So findest du die Gruppe auch in der Obsidian-Suche und in der Tag-Ansicht. Schreibst du das Tag in der Textansicht an ein weiteres Thema, kommt es mit in die Umrandung.</p>')}
  ${note('tip', 'Umrandungen in Umrandungen', '<p>Umrandungen dürfen ineinander liegen. Die äußere bekommt dann automatisch etwas mehr Abstand, damit beide Titel lesbar bleiben.</p>')}
</section>

<section class="chapter">
  <p class="kicker">Kapitel 11</p>
  <h1 class="title">Lernen mit der Mindmap</h1>
  <p class="lead">Eine Mindmap zeigt, wie Begriffe zusammenhängen. Zwei Werkzeuge machen daraus eine Lernkarte: <strong>Erklärungen</strong> zu einzelnen Begriffen und <strong>Querverbindungen</strong> zwischen beliebigen Themen.</p>
  <h2>Begriff :: Erklärung</h2>
  <p>Schreibe im Thema den Begriff, dann <code>::</code> und die Erklärung. Die Mindmap zeigt nur den Begriff, ein kleines Symbol daneben verrät, dass es mehr gibt. Mit <kbd>⇧</kbd><kbd>Enter</kbd> beginnt beim Schreiben ein weiterer Stichpunkt.</p>
  <div class="grid2">
    <div>
<pre>Kroatien :: Adria-Küste mit über 1000 Inseln
Euro seit 2023          <span class="k">← ⇧ Enter</span>
Hauptstadt Zagreb</pre>
      <ul>
        <li><strong>Darüberfahren</strong> zeigt die Erklärung kurz als Karte.</li>
        <li><strong>Klick auf das Symbol</strong> klappt sie im Thema auf und wieder zu.</li>
        <li>${tbIcon('explain-all')} <span class="ui">Erklärungen zeigen</span> klappt alle auf einmal auf, zum Wiederholen oder Ausdrucken.</li>
        <li>${tbIcon('explain')} <span class="ui">Erklärung</span> in der Leiste am Thema öffnet das Thema zum Schreiben, mit <code>::</code> schon eingefügt.</li>
      </ul>
    </div>
    ${shot('card', [800, 250, 420, 340], '<b>Beim Darüberfahren</b>: Erklärung zu „Kroatien“.')}
  </div>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 11 · Fortsetzung</p>
  <div class="grid2">
    ${shot('explainall', [800, 220, 420, 410], '<b>Erklärungen zeigen</b>: alle Stichpunkte stehen im Thema.')}
    <div>
      <h2 style="margin-top:0">Querverbindungen</h2>
      <p>Querverbindungen zeigen Zusammenhänge quer durch die Mindmap: Ursache und Wirkung, Gegensätze, Beispiele.</p>
      <div class="steps">
        <div class="step"><h3>Verbinden</h3><p>Thema wählen, in der Leiste ${tbIcon('relation')} <span class="ui">Querverbindung</span> klicken und dann das Zielthema anklicken. Bei zwei gewählten Themen genügt ein Klick.</p></div>
        <div class="step"><h3>Beschriften</h3><p>Gleich danach tippst du die Beschriftung, zum Beispiel „verursacht“ oder „nötig für“. Leer lassen geht auch.</p></div>
        <div class="step"><h3>Ändern</h3><p>Pfeil oder Beschriftung anklicken wählt die Verbindung. Doppelklick benennt um, die Leiste kehrt die Richtung um oder löscht.</p></div>
      </div>
    </div>
  </div>
  <div class="grid2">
    ${shot('relation', [800, 255, 420, 330], '<b>Zwei Querverbindungen</b>, „nötig für“ ist gewählt.')}
    ${note('tip', 'Eingeklappte Zweige', '<p>Ist das Ziel einer Querverbindung eingeklappt, zeigt der Pfeil blass auf das nächste sichtbare Thema. Löschst du ein Thema, verschwinden seine Querverbindungen mit; <kbd>⌘</kbd><kbd>Z</kbd> holt beides zurück.</p>')}
  </div>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 12</p>
  <h1 class="title">Die Mindmap als Text</h1>
  <p class="lead">Mit ${tbIcon('markdown')} <span class="ui">Markdown</span> wechselst du zur Textansicht derselben Notiz, zum Beispiel um viel auf einmal zu tippen oder Text aus einer anderen Notiz einzufügen.</p>
  <ul>
    <li><strong>Zurück zur Mindmap:</strong> Befehlspalette (<kbd>⌘</kbd><kbd>P</kbd>) → <span class="ui">Zwischen Mindmap und Markdown umschalten</span>. Lege dir dafür am besten ein Tastenkürzel fest (Einstellungen → Tastenkürzel).</li>
    <li><strong>Mindmaps öffnen immer grafisch:</strong> aus der Dateiliste, über Links, die Suche und nach dem Neustart.</li>
    <li><strong>Erkennungszeichen:</strong> Mindmaps tragen ganz oben die Eigenschaft <code>mindmap-plugin: basic</code>. Im Dateibaum steht vor ihnen ein kleines Mindmap-Symbol.</li>
    <li><strong>Normale Notiz als Mindmap:</strong> Rechtsklick auf die Notiz → <span class="ui">Als Mindmap öffnen (und merken)</span>.</li>
  </ul>
  <h2>Schreibweisen für Erklärungen, Querverbindungen und Umrandungen</h2>
<pre>- Kroatien :: Adria-Küste mit über 1000 Inseln #Favoriten   <span class="k">← Erklärung, Umrandung</span>
	:: Euro seit 2023                                     <span class="k">← weiterer Stichpunkt</span>
- Mietwagen
	→ nötig für: Algarve                                  <span class="k">← Querverbindung</span></pre>
  <ul>
    <li><code>::</code> zählt nur mit einem Leerzeichen dahinter. <code>std::vector</code> oder Text in <code>\`Code\`</code> bleiben unverändert.</li>
    <li>Eine Querverbindung steht als Zeile <code>→ Beschriftung: Ziel</code> unter dem Ausgangsthema, ohne Beschriftung einfach <code>→ Ziel</code>. Statt <code>→</code> darfst du auch <code>-&gt;</code> tippen. Gibt es den Zieltitel mehrfach, steht der Pfad da, zum Beispiel <code>→ Reiseziel / Kroatien</code>. Findet sich das Ziel nicht, bleibt die Zeile als Notiz stehen.</li>
  </ul>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 12 · Fortsetzung</p>
  <h2 style="margin-top:0">Was am Ende der Notiz steht</h2>
  <p>Hast du Farben, Positionen, Schriftgrößen oder eine Stilvorlage gewählt, merkt sich Mindmap Notes das in einem kleinen Block am Ende der Notiz. Dort stehen auch deine <strong>Textboxen</strong> und die Titel und Farben der <strong>Umrandungen</strong>. In der Leseansicht von Obsidian ist der Block unsichtbar. Lass ihn einfach stehen.</p>
<pre><span class="m">%% mindmap:settings</span>
<span class="m">\`\`\`json</span>
{ "theme": "night", "nodes": { "Urlaubsplanung / Budget": { "x": -60, "y": 170 } },
  "groups": [ { "tag": "Favoriten", "col": "#E5484D" } ] }
<span class="m">\`\`\`</span>
<span class="m">%%</span></pre>
  ${note('warn', 'Themen im Text umbenennen', '<p>Positionen und Farben hängen am Titel des Themas. Benennst du ein Thema in der <strong>Textansicht</strong> um, verliert nur dieses Thema seine Sonderposition oder -farbe. In der Mindmap selbst kannst du gefahrlos umbenennen.</p>')}
</section>

<section class="chapter">
  <p class="kicker">Kapitel 13</p>
  <h1 class="title">Exportieren und teilen</h1>
  ${art('manual-export', 'side')}
  <p class="lead">Über ${tbIcon('share')} <span class="ui">Export</span> speicherst du die ganze Mindmap als Bild.</p>
  <ul>
    <li><strong>PNG-Bild:</strong> zum Verschicken, für Präsentationen, Dokumente oder zum Ausdrucken.</li>
    <li><strong>SVG-Grafik:</strong> verlustfrei skalierbar, für Druck und Grafikprogramme.</li>
  </ul>
  <p>Textboxen, Umrandungen, Querverbindungen samt Beschriftung, Farben, Schriftgrößen und Auszeichnungen wie fett, kursiv oder markiert kommen mit ins Bild. Aufgeklappte Erklärungen stehen als Stichpunkte im Thema, so eignet sich das Bild auch als Lernblatt.</p>
  <p>Die Datei landet im selben Ordner wie die Mindmap und erscheint sofort in der Dateiliste.</p>
  ${note('tip', 'Als PDF', '<p>Öffne das PNG in der Vorschau (Mac) bzw. der Fotos-App (Windows) und wähle <strong>Drucken → Als PDF sichern</strong>.</p>')}
  <div class="clear"></div>
  ${shot('export', [800, 0, 600, 190], '<b>Export-Menü</b> mit PNG und SVG.', [], [1400, 820], '75%')}
  ${note('ok', 'Mindmap weitergeben', '<p>Schicke einfach die <strong>.md-Datei</strong>. Wer Mindmap Notes hat, sieht die Mindmap, alle anderen eine ordentliche Gliederung.</p>')}
</section>

<section class="chapter">
  <p class="kicker">Kapitel 14</p>
  <h1 class="title">Alle Tastenkürzel</h1>
  <table class="tight">
    <tr><th style="width:42%">Taste</th><th>Wirkung</th></tr>
    ${keys.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}
  </table>
</section>

<section class="chapter">
  <p class="kicker">Kapitel 15</p>
  <h1 class="title">Fragen und Tipps</h1>
  <table class="tight">
    <tr><th style="width:38%">Frage</th><th>Antwort</th></tr>
    <tr><td><b>Ich habe aus Versehen etwas gelöscht.</b></td><td><kbd>⌘</kbd><kbd>Z</kbd> oder ${tbIcon('undo')} holt es zurück, beliebig viele Schritte.</td></tr>
    <tr><td><b>Die Mindmap ist verrutscht oder zu groß.</b></td><td>${tbIcon('fit')} unten rechts passt alles ins Fenster ein. ${tbIcon('tidy')} ordnet verschobene Themen neu.</td></tr>
    <tr><td><b>Eine Notiz öffnet als Text.</b></td><td>Rechtsklick → <b>Als Mindmap öffnen (und merken)</b>. Danach öffnet sie immer grafisch.</td></tr>
    <tr><td><b>Ich möchte eine Gliederung aus einer anderen Notiz übernehmen.</b></td><td>Listenpunkte dort kopieren, in der Mindmap ein Thema wählen und <kbd>⌘</kbd><kbd>V</kbd> drücken. Die Liste wird als Zweig eingefügt.</td></tr>
    <tr><td><b>Gilt die Stilvorlage für alle Mindmaps?</b></td><td>Nein, jede Mindmap merkt sich ihre eigene. Die Vorlage für neue Mindmaps stellst du ein unter Einstellungen → Mindmap Notes.</td></tr>
    <tr><td><b>Warum sehe ich meine Textboxen nicht in der Leseansicht?</b></td><td>Textboxen gehören zur Mindmap und stehen im unsichtbaren Block am Ende der Notiz. Die Obsidian-Suche findet ihren Text trotzdem.</td></tr>
    <tr><td><b>Ich habe ein ganzes Thema fett gemacht. Was steht jetzt in der Notiz?</b></td><td>Der Titel mit Markdown-Zeichen, zum Beispiel <code>## **Reiseziel**</code>. Ein zweiter Klick auf <b>B</b> nimmt das zurück.</td></tr>
    <tr><td><b>Warum steht in der Notiz plötzlich ein #Tag hinter einem Thema?</b></td><td>Das Thema liegt in einer Umrandung. Der Titel der Umrandung wird zum Tag (Kapitel 10). Entfernst du die Umrandung, verschwindet auch das Tag.</td></tr>
    <tr><td><b>Ich sehe die Erklärung zu einem Begriff nicht.</b></td><td>Fahre mit der Maus über das Thema oder klicke auf das kleine Symbol daneben. ${tbIcon('explain-all')} in der Werkzeugleiste klappt alle Erklärungen auf.</td></tr>
    <tr><td><b>Eine Querverbindung ist blass.</b></td><td>Ihr Start- oder Zielthema liegt in einem eingeklappten Zweig. Klappst du ihn auf, zeigt der Pfeil wieder auf das richtige Thema.</td></tr>
    <tr><td><b>Was bedeuten die kleinen blauen i-Symbole?</b></td><td>Das ist die eingebaute Hilfe (Kapitel 2). Sie erscheinen, wenn die Maus über einem Bedienelement ist. Maus auf das <b>i</b> = Erklärung. Das <b>?</b> unten links schaltet die Hilfe aus und wieder ein.</td></tr>
    <tr><td><b>Gibt es Mindmap Notes auch auf Englisch?</b></td><td>Ja. <b>DE | EN</b> unten links schaltet die Oberfläche um (Kapitel 2). Deine Inhalte ändern sich dabei nicht.</td></tr>
    <tr><td><b>Funktioniert das auf dem iPad?</b></td><td>Ja. Tippen statt klicken, mit zwei Fingern zoomen und verschieben.</td></tr>
    <tr><td><b>Wo finde ich die Einstellungen?</b></td><td>Einstellungen → Mindmap Notes: Sprache, Stilvorlage für neue Mindmaps, „immer grafisch öffnen“, Ordner für neue Mindmaps und deine eigenen Farbpaletten.</td></tr>
  </table>
  ${note('ok', 'Viel Freude!', '<p>Am besten lernst du Mindmap Notes beim Ausprobieren. Alles lässt sich mit <kbd>⌘</kbd><kbd>Z</kbd> rückgängig machen.</p>')}
</section>
`;

export const handbuch = page('Mindmap Notes – Benutzerhandbuch', 'Mindmap Notes · Benutzerhandbuch', body);
