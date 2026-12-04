// Neuerungen: aktuelle Version, 0.4.2 (Community-Plugins), 0.4.1 (Umbenennung), 0.4.0, 0.3.1 und alles seit 0.2.0
import { VERSION, logo, note, page, shot, tbIcon } from './lib.ts';

type Item = [icon: string, title: string, text: string];

const area = (title: string, items: Item[]) => `
  <h2>${title}</h2>
  <table class="news">
    ${items.map(([ic, t, x]) => `<tr><td class="icon">${tbIcon(ic)}</td><td><b>${t}</b><br>${x}</td></tr>`).join('')}
  </table>`;

const news: Item[] = [
  ['globe', 'Deutsch oder Englisch', 'Der neue Umschalter <b>DE | EN</b> unten links wechselt die ganze Oberfläche sofort zwischen Deutsch und Englisch: Werkzeugleiste, Hinweise, Menüs, Meldungen, Stilvorlagen und alle Hilfekarten samt Grafiken. Deine Inhalte bleiben unverändert.'],
  ['help', 'Info-Symbole erst beim Darüberfahren', 'Das kleine <b>i</b> erscheint nur noch an dem Bedienelement, über dem die Maus gerade ist. So bleibt die Oberfläche ruhig. Beim Einschalten der Hilfe mit dem <b>?</b> leuchten alle Symbole kurz auf, damit du siehst, wo es Hilfe gibt.'],
  ['swatches', 'Sprache in den Einstellungen', 'Unter Einstellungen → Mindmap Notes → <b>Sprache / Language</b>. Beim ersten Start gilt die Sprache von Obsidian. Befehle und Kontextmenü übernehmen die Sprache nach einem Neustart von Obsidian.'],
];

const help: Item[] = [
  ['help', 'Info-Symbole an allen Bedienelementen', 'Jeder Knopf der Werkzeugleiste, die Leiste am gewählten Element, die Formatleiste, der Name, der Zoom und der Sub-Mindmap-Pfad haben ein kleines blaues <b>i</b>, auch ausgegraute Knöpfe. Seit 0.4.0 erscheint es beim Darüberfahren.'],
  ['explain', 'Hilfekarten mit Grafik', 'Mit der Maus auf dem <b>i</b> erscheint eine Karte mit bewegter Grafik, kurzer Erklärung, Schritten und Tastenkürzeln. Bei ausgegrauten Knöpfen steht dabei, was fehlt. Ein Klick hält die Karte offen, <kbd>Esc</kbd> schließt sie. Passt sich hellen und dunklen Themes an.'],
  ['mindmap', 'Bedienung auf einen Blick', 'Der Knopf <b>Bedienung</b> unten links zeigt alle Mausgriffe und die wichtigsten Tasten auf einer Karte.'],
  ['focus', 'Ein- und ausblenden', 'Das <b>?</b> unten links blendet die Info-Symbole aus und wieder ein. Die Einstellung bleibt gespeichert.'],
];

const learn: Item[] = [
  ['explain', 'Begriff :: Erklärung', 'Schreibe <code>Begriff :: Erklärung</code> in ein Thema. Die Mindmap zeigt nur den Begriff, die Erklärung erscheint beim Darüberfahren oder aufgeklappt im Thema. Mit <kbd>⇧</kbd><kbd>Enter</kbd> kommen weitere Stichpunkte dazu.'],
  ['explain-all', 'Erklärungen zeigen', 'Neuer Knopf in der Werkzeugleiste: klappt alle Erklärungen auf einmal auf, zum Wiederholen oder als Lernblatt im Export.'],
  ['relation', 'Querverbindungen', 'Beschriftete Pfeile zwischen beliebigen Themen, quer über alle Zweige, zum Beispiel „verursacht“ oder „nötig für“. Richtung umkehren, umbenennen und löschen über die Leiste an der Verbindung.'],
  ['group', 'Umrandungen', 'Themen und Textboxen mit einer beschrifteten Umrandung zusammenfassen (<kbd>⌘</kbd><kbd>G</kbd>). Der Titel wird in der Notiz zum Tag, zum Beispiel <code>#Favoriten</code>, und ist damit in der Obsidian-Suche zu finden.'],
];

const design: Item[] = [
  ['palette', 'Farbe & Deckkraft für jedes Element', 'Rahmen, Hintergrund und Deckkraft für Themen, Textboxen und Umrandungen, auch per Rechtsklick. Freie Farbauswahl über den bunten Punkt. Auf dunklem Hintergrund wird die Schrift automatisch hell.'],
  ['swatches', 'Farbpalette & Transparenz', 'Eigene Zweigfarben für die ganze Mindmap und die Deckkraft aller Hintergründe. Als Vorlage speichern und in jeder Mindmap wieder anwenden. Vorlagen verwalten unter Einstellungen → Mindmap Notes → Eigene Farbpaletten.'],
  ['format', 'Textformat', 'Schriftgröße (klein bis sehr groß) und Textfarbe für jedes Thema und jede Textbox. Die Schrift wird außerdem mit jeder Ebene etwas kleiner.'],
];

const text: Item[] = [
  ['textbox', 'Textboxen für Bemerkungen', 'Freie Textboxen neben der Mindmap, angelegt über die Werkzeugleiste oder <kbd>⇧</kbd> + Doppelklick. Mit Zwischenüberschriften (<code>#</code>), Aufzählungen (<code>-</code>) und Punkten zum Abhaken (<code>- [ ]</code>). Darstellung als Zettel, mit Rahmen oder als reiner Text, Breite per Griff am Rand.'],
  ['pin', 'Bemerkung an ein Thema heften', 'Eine Textbox lässt sich an ein Thema heften. Eine gepunktete Linie zeigt die Zuordnung, die Box wandert mit dem Thema und verschwindet mit dem eingeklappten Zweig.'],
  ['code', 'Formatleiste beim Schreiben', 'Beim Schreiben erscheint über dem Text eine Leiste für fett, kursiv, durchgestrichen, markiert, Code, Weblink, Link auf eine Notiz und Aufzählung. Tastenkürzel: <kbd>⌘</kbd><kbd>B</kbd>, <kbd>⌘</kbd><kbd>I</kbd>, <kbd>⇧</kbd><kbd>⌘</kbd><kbd>X</kbd>, <kbd>⇧</kbd><kbd>⌘</kbd><kbd>H</kbd>, <kbd>⌘</kbd><kbd>K</kbd>.'],
];

const work: Item[] = [
  ['pencil', 'Leiste am gewählten Element', 'Über jedem gewählten Thema, jeder Textbox, Umrandung und Querverbindung stehen die passenden Befehle direkt am Element.'],
  ['child', 'Mehrfachauswahl', '<kbd>⇧</kbd> + Klick oder <kbd>⌘</kbd> + Klick wählt weitere Elemente, <kbd>⇧</kbd> + Ziehen auf freier Fläche zieht ein Auswahlrechteck. Farbe, Umranden und Löschen wirken auf alle gewählten Elemente.'],
  ['trash', 'Löschen für alles', 'Löschen und <kbd>Entf</kbd> entfernen jetzt auch Textboxen, Umrandungen und Querverbindungen. Alles lässt sich mit <kbd>⌘</kbd><kbd>Z</kbd> zurückholen.'],
  ['outline', 'Gliederung erweitert', 'Die Seitenleiste zeigt zusätzlich Erklärungen, Textboxen, Umrandungen und Querverbindungen.'],
  ['share', 'Export erweitert', 'PNG und SVG enthalten Textboxen, Umrandungen, Querverbindungen samt Beschriftung, aufgeklappte Erklärungen, eigene Farben und die Formatierung.'],
];

const body = `
<style>
  .news { margin-top: 1mm; }
  .news td { vertical-align: top; padding-top: 2.4mm; padding-bottom: 2.4mm; }
  .news td.icon { width: 11mm; }
  .newshead { display: flex; align-items: center; gap: 10px; font: 600 11pt var(--display); color: var(--accent-ink); margin-bottom: 8mm; }
</style>
<section>
  <div class="newshead">${logo(26)} Mindmap Notes für Obsidian</div>
  <p class="kicker">Version ${VERSION}</p>
  <h1 class="title">Einstellungen wandern mit dem Vault</h1>
  <p class="lead">Die gewählte Sprache und ob die Hilfe ein- oder ausgeschaltet ist, speichert Mindmap Notes jetzt in seinen eigenen Plugin-Einstellungen. Damit gelten sie überall, wo du den Vault öffnest, zum Beispiel über Obsidian Sync auch auf anderen Geräten.</p>
  ${note('tip', 'Nach dem Update', '<p>Beim ersten Start gilt die Sprache von Obsidian, die Hilfe ist eingeschaltet. Falls du vorher eine andere Sprache gewählt hattest, wähle sie einmal neu: unten links mit <b>DE | EN</b> oder unter Einstellungen → Mindmap Notes → <b>Sprache / Language</b>. Dasselbe gilt für das <b>?</b>, wenn du die Hilfe ausgeschaltet hattest.</p>')}
  <p class="small muted">Außerdem setzt ein Klick in ein Thema die Schreibmarke jetzt über die aktuelle Schnittstelle der Browser. An Bedienung und Mindmaps ändert sich nichts.</p>
</section>

<section class="chapter">
  <p class="kicker">Version 0.4.2</p>
  <h1 class="title">Jetzt direkt in Obsidian installieren</h1>
  <p class="lead">Mindmap Notes steht im offiziellen Verzeichnis der Community-Plugins. Du kannst es damit direkt in Obsidian finden, installieren und aktuell halten, ganz ohne Installationsprogramm.</p>
  ${note('ok', 'So geht es', '<p>In Obsidian: Einstellungen → Community-Plugins → <b>Durchsuchen</b>, nach <b>Mindmap Notes</b> suchen, installieren und aktivieren. Neue Versionen erscheinen dort automatisch unter „Nach Updates suchen“.</p>')}
  <p class="small muted">Version 0.4.2 enthält außerdem kleine technische Anpassungen an Obsidians automatische Prüfung. An Bedienung und Mindmaps ändert sich nichts.</p>
</section>

<section class="chapter">
  <p class="kicker">Version 0.4.1</p>
  <h1 class="title">Neuer Name: Mindmap Notes</h1>
  <p class="lead">Das Plugin hieß bisher „Simple Mindmap“. Weil es im Obsidian-Verzeichnis für Community-Plugins schon ein anderes Plugin mit diesem Namen gibt, heißt es ab Version 0.4.1 <b>Mindmap Notes</b>. Funktionen und Bedienung bleiben gleich.</p>
  ${note('ok', 'Einfach drüberinstallieren', '<p>Das Installationsprogramm erkennt eine vorhandene „Simple Mindmap“, übernimmt deine Einstellungen und eigenen Farbpaletten und entfernt die alte Version. Deine Mindmaps bleiben unverändert und öffnen sich wie gewohnt.</p>')}
  ${note('tip', 'Von Hand installiert?', '<p>Kopiere den neuen Ordner <code>mindmap-notes</code> nach <code>.obsidian/plugins/</code>. Dann in Obsidian unter Community-Plugins: <b>Simple Mindmap</b> ausschalten, <b>Mindmap Notes</b> einschalten (es übernimmt dabei deine Einstellungen) und zuletzt Simple Mindmap über das Papierkorb-Symbol entfernen.</p>')}
</section>

<section class="chapter">
  <p class="kicker">Version 0.4.0</p>
  <h1 class="title">Deutsch und Englisch</h1>
  <p class="lead">Version 0.4.0 spricht Englisch: Ein Klick unten links wechselt die ganze Oberfläche zwischen Deutsch und Englisch. Außerdem ist die Hilfe dezenter geworden: Das <b>i</b> erscheint erst, wenn du mit der Maus über ein Bedienelement fährst.</p>
  ${shot('helplang', [0, 0, 1400, 733], '<b>Neu:</b> die englische Oberfläche, unten links der Umschalter <b>DE | EN</b> mit seiner Hilfekarte.', [], [1400, 820], '90%')}
  ${area('Neu in Version 0.4.0', news)}
  <p class="small muted">Mehr dazu im <b>Benutzerhandbuch</b>, Kapitel 2: „Hilfe direkt in der Mindmap“ und „Deutsch oder Englisch“.</p>
</section>

<section class="chapter">
  <p class="kicker">Version 0.3.1</p>
  <h1 class="title">Hilfe direkt in der Mindmap</h1>
  <p class="lead">Version 0.3.1 brachte die eingebaute Hilfe: Ein kleines <b>i</b> an jedem Bedienelement erklärt mit Bild und Text, was es tut. Damit findest du dich auch in den vielen Funktionen zurecht, die mit 0.3.0 dazugekommen sind.</p>
  ${shot('help', [80, 0, 1000, 440], 'Hilfekarte zum Knopf „Querverbindung“, darüber das Info-Symbol des Knopfs.', [], [1400, 820], '86%')}
  ${area('Die Hilfe im Einzelnen', help)}
</section>

<section class="chapter">
  <p class="kicker">Version 0.3.0</p>
  <h1 class="title">Was ist neu seit Version 0.2.0?</h1>
  <p class="lead">Version 0.3.0 macht aus der Mindmap ein Werkzeug zum Lernen: Begriffe mit Erklärungen, Querverbindungen zwischen Themen und Umrandungen für alles, was zusammengehört. Dazu kommen Textboxen, freie Farben und eine Leiste direkt am gewählten Element.</p>
  ${shot('relation', [800, 255, 420, 330], '<b>Neu:</b> Querverbindungen mit Beschriftung und Erklärungen zu Begriffen (Symbol an „Kroatien“).', [], [1400, 820], '78%')}
  ${note('ok', 'Deine Mindmaps bleiben, wie sie sind', '<p>Alles Neue wird als ganz normales Markdown gespeichert: <code>::</code> für Erklärungen, <code>→</code> für Querverbindungen, Tags für Umrandungen. Bestehende Mindmaps öffnen sich unverändert.</p>')}
</section>

<section class="chapter">
  ${area('Lernen und Zusammenhänge', learn)}
  ${area('Farben und Gestaltung', design)}
</section>

<section class="chapter">
  ${area('Texte und Bemerkungen', text)}
  ${area('Arbeiten mit der Mindmap', work)}
  ${note('tip', 'Mehr dazu', '<p>Alle Funktionen mit Bildern und Schritt-für-Schritt-Anleitungen stehen im <b>Benutzerhandbuch</b>: Kapitel 6 (Farben), 9 (Textboxen), 10 (Auswählen und umranden) und 11 (Lernen mit der Mindmap).</p>')}
</section>
`;

export const neuerungen = page(`Mindmap Notes ${VERSION} – Neuerungen`, `Mindmap Notes · Neuerungen in ${VERSION}`, body);
