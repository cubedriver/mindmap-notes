// Installationsanleitung
import { VERSION, art, cover, logo, note, page, shot, tbIcon } from './lib.ts';

const ZIP = `Mindmap-Notes-Installation-${VERSION}.zip`;

const macBlocked = `<div class="mock"><div class="bar"><i></i><i></i><i></i></div><div class="body" style="text-align:center;padding:5mm 6mm">
  <div style="width:12mm;height:12mm;margin:0 auto 3mm;border-radius:3mm;background:#eef0ff;display:grid;place-items:center">${logo(26)}</div>
  <b>„Mindmap Notes installieren“ wurde nicht geöffnet</b>
  <p class="small muted" style="margin:2mm 0 4mm">Apple konnte nicht überprüfen, ob diese App frei von Schadsoftware ist …</p>
  <span class="btn">In den Papierkorb legen</span> &nbsp; <span class="btn primary">Fertig</span>
</div></div>`;

const macSettings = `<div class="mock"><div class="bar"><i></i><i></i><i></i><span class="t">Datenschutz &amp; Sicherheit</span></div><div class="split">
  <div class="side"><div>Allgemein</div><div>Darstellung</div><div>Kontrollzentrum</div><div class="sel">Datenschutz &amp; Sicherheit</div><div>Schreibtisch &amp; Dock</div></div>
  <div class="body"><div class="small muted" style="margin-bottom:2mm">Sicherheit</div>
    <div class="row"><span>Apps erlauben von: <b>App Store &amp; bekannte Entwickler</b></span></div>
    <div class="row"><span>„Mindmap Notes installieren“ wurde blockiert, um deinen Mac zu schützen.</span><span class="btn hl">Dennoch öffnen</span></div>
  </div></div></div>`;

const macPick = `<div class="mock"><div class="bar"><i></i><i></i><i></i><span class="t">Mindmap Notes installieren</span></div><div class="body">
  <div style="margin-bottom:2.5mm">In welchen Vault soll Mindmap Notes installiert werden?</div>
  <div class="list" style="border:1px solid #d8dbe2;border-radius:1.6mm;padding:1mm;margin-bottom:3mm">
    <div class="sel">Notizen — ~/Documents/Notizen</div><div>Arbeit — ~/Documents/Arbeit</div><div>Anderen Ordner auswählen …</div></div>
  <div style="text-align:right"><span class="btn">Abbrechen</span> &nbsp; <span class="btn primary hl">Installieren</span></div>
</div></div>`;

const winSmartScreen = `<div class="mock win"><div class="bar" style="background:#0067c0;color:#fff;border:none"><span>Windows hat den PC geschützt</span><span>✕</span></div><div class="body" style="background:#0067c0;color:#fff">
  <p class="small" style="margin-bottom:2mm">Von Microsoft Defender SmartScreen wurde der Start einer unbekannten App verhindert …</p>
  <p class="small" style="text-decoration:underline;margin-bottom:4mm"><span class="hl" style="outline-color:#ffd166">Weitere Informationen</span></p>
  <div style="text-align:right"><span class="btn hl" style="outline-color:#ffd166;color:#0067c0">Trotzdem ausführen</span> &nbsp; <span class="btn" style="color:#0067c0">Nicht ausführen</span></div>
</div></div>`;

const winConsole = `<div class="mock win"><div class="bar"><span>Mindmap Notes – Installation</span><span>—  ☐  ✕</span></div><div class="console"><span class="c">  Mindmap Notes - Installation fuer Obsidian</span>
<span class="c">  ============================================</span>

  In welchen Vault soll Mindmap Notes installiert werden?

   [1]  Notizen
        <span class="d">C:\\Users\\Anna\\Documents\\Notizen</span>
   [2]  Anderen Ordner angeben ...

  Nummer eingeben (mehrere mit Komma, z. B. 1,2): <b>1</b>
<span class="g">  OK: installiert in C:\\Users\\Anna\\Documents\\Notizen\\.obsidian\\plugins\\mindmap-notes</span></div></div>`;

const obsSettings = (step: 'restricted' | 'enabled') => `<div class="mock"><div class="bar"><i></i><i></i><i></i><span class="t">Einstellungen</span></div><div class="split">
  <div class="side"><div style="font-weight:700;color:#8a8f9c;font-size:7.4pt;letter-spacing:.06em">OPTIONEN</div><div>Allgemein</div><div>Editor</div><div>Dateien und Links</div><div>Darstellung</div><div>Tastenkürzel</div><div>Core-Plugins</div><div class="sel ${step === 'restricted' ? '' : ''}">Community-Plugins</div></div>
  <div class="body">${
    step === 'restricted'
      ? `<div class="row"><div><b>Eingeschränkter Modus ist aktiv</b><div class="small muted">Community-Plugins werden nicht geladen.</div></div><span class="btn accent hl">Community-Plugins aktivieren</span></div>`
      : `<div class="row"><div><b>Installierte Plugins</b><div class="small muted">Plugins von der Community</div></div><span class="small muted">↻</span></div>
         <div class="row"><div style="display:flex;gap:2.5mm;align-items:center">${logo(16)}<div><b>Mindmap Notes</b> <span class="small muted">${VERSION}</span><div class="small muted">Markdown-Notizen als Mindmap anzeigen und bearbeiten</div></div></div><span class="switch on hl"></span></div>`
  }</div></div></div>`;

const body = `
${cover({
  kicker: 'Installationsanleitung',
  title: 'In fünf Minuten zur <span>ersten Mindmap</span>',
  sub: 'Diese Anleitung führt dich Schritt für Schritt durch die Installation des Obsidian-Plugins „Mindmap Notes“ – auf dem Mac, unter Windows oder von Hand.',
  artName: 'guide-cover',
  meta: `<b>Version ${VERSION}</b> · für Obsidian ab 1.5`,
})}

<section class="chapter">
  <p class="kicker">Überblick</p>
  <h1 class="title">Bevor es losgeht</h1>
  <p class="lead">Mindmap Notes ist eine Erweiterung (Plugin) für die Notiz-App Obsidian. Sie zeigt Notizen als farbige Mindmap an und speichert jede Mindmap als ganz normale Markdown-Notiz.</p>

  <h2>Was du brauchst</h2>
  <div class="grid3">
    <div class="note tip" style="display:block;margin:0"><b class="h">Obsidian</b>Kostenlos von <code>obsidian.md</code>, Version 1.5 oder neuer.</div>
    <div class="note tip" style="display:block;margin:0"><b class="h">Einen Vault</b>Den Notiz-Ordner, den Obsidian öffnet. Ein leerer, neuer Vault genügt.</div>
    <div class="note tip" style="display:block;margin:0"><b class="h">Das Installationspaket</b>Die Datei <code style="white-space:normal">${ZIP}</code>.</div>
  </div>

  <h2>Der Ablauf auf einen Blick</h2>
  <div class="flow">
    <div class="f"><span class="n">1</span><b>Entpacken</b>ZIP-Datei öffnen</div>
    <div class="f"><span class="n">2</span><b>Installieren</b>Installer starten</div>
    <div class="f"><span class="n">3</span><b>Vault wählen</b>Wohin soll das Plugin?</div>
    <div class="f"><span class="n">4</span><b>Einschalten</b>in Obsidian</div>
    <div class="f"><span class="n">5</span><b>Loslegen</b>erste Mindmap</div>
  </div>

  <h2>Das steckt im Paket</h2>
  <div class="grid2">
    <div class="tree"><span class="d">Mindmap-Notes-Installation/</span>
├─ <span class="d">Mac/</span>
│  └─ Mindmap Notes installieren.app  <span class="c">← Mac</span>
├─ <span class="d">Windows/</span>
│  ├─ Installieren.bat  <span class="c">← Windows</span>
│  └─ installer.ps1
├─ <span class="d">Plugin-Dateien/mindmap-notes/</span>
│  ├─ main.js · manifest.json · styles.css
├─ <span class="d">Beispiel-Mindmaps/</span>  <span class="c">← zum Ausprobieren</span>
│  ├─ Solarstrom  <span class="c">(deutsch)</span>
│  └─ Solar Power  <span class="c">(englisch)</span>
├─ Installationsanleitung.pdf
├─ Benutzerhandbuch.pdf
└─ Neuerungen.pdf  <span class="c">← was ist neu?</span></div>
    <div>
      <p>Wähle <strong>einen</strong> der drei Wege:</p>
      <ul>
        <li><strong>Weg A – Mac:</strong> Installationsprogramm mit Auswahlfenster (Seite 3).</li>
        <li><strong>Weg B – Windows:</strong> Installationsprogramm im Konsolenfenster (Seite 5).</li>
        <li><strong>Weg C – von Hand:</strong> Ordner selbst kopieren. Klappt überall, auch unter Linux (Seite 7).</li>
      </ul>
      ${note('ok', 'Deine Notizen bleiben unangetastet', '<p>Die Installation legt nur einen Ordner im versteckten Bereich <code>.obsidian</code> deines Vaults an.</p>')}
    </div>
  </div>
</section>

<section class="chapter">
  <p class="kicker">Weg A</p>
  <h1 class="title">Installation auf dem Mac</h1>
  ${art('guide-unzip', 'side')}
  <div class="steps">
    <div class="step"><h3>Obsidian beenden</h3><p>Schließe Obsidian, falls es geöffnet ist: in Obsidian <kbd>⌘</kbd><kbd>Q</kbd> drücken. Das Installationsprogramm erinnert dich sonst daran.</p></div>
    <div class="step"><h3>ZIP-Datei entpacken</h3><p>Doppelklicke auf <code style="white-space:normal">${ZIP}</code>. Im selben Ordner erscheint der Ordner <span class="ui">Mindmap-Notes-Installation</span>.</p></div>
    <div class="step"><h3>Installationsprogramm starten</h3><p>Öffne den Ordner <span class="ui">Mac</span> und doppelklicke auf <span class="ui">Mindmap Notes installieren</span>.</p>
      <p>Weil das Programm nicht aus dem App Store kommt, blockiert macOS den ersten Start. Das ist normal. So erlaubst du ihn einmalig:</p>
    </div>
  </div>
  <div class="clear"></div>
  <div class="avoid" style="display:grid;grid-template-columns:62mm 1fr;gap:5mm;align-items:start">
    <div>${macBlocked}<div class="mock-caption"><b>a)</b> Meldung mit <b>Fertig</b> schließen.</div></div>
    <div>${macSettings}<div class="mock-caption"><b>b)</b> <b>Systemeinstellungen → Datenschutz &amp; Sicherheit</b>, nach unten scrollen, <b>Dennoch öffnen</b> klicken und mit Passwort oder Touch ID bestätigen.</div></div>
  </div>
  ${note('tip', 'Ältere macOS-Versionen (bis macOS 14)', '<p>Dort reicht ein <strong>Rechtsklick</strong> auf das Programm → <strong>Öffnen</strong> → noch einmal <strong>Öffnen</strong>.</p>')}
</section>

<section class="chapter">
  <div class="steps" style="counter-reset: step 3">
    <div class="step"><h3>Vault auswählen</h3>
      <p>Das Programm zeigt alle Vaults, die Obsidian kennt. Markiere einen oder mehrere (mit gedrückter <kbd>⌘</kbd>-Taste) und klicke auf <span class="ui">Installieren</span>. Ist dein Vault nicht dabei, wähle <span class="ui">Anderen Ordner auswählen …</span> und zeige auf den Vault-Ordner.</p>
      <div style="max-width:120mm;margin:3mm 0 2mm">${macPick}</div>
      <p class="small muted">Fragt macOS, ob das Programm auf „Dokumente“ oder „iCloud Drive“ zugreifen darf, klicke auf <b>Erlauben</b>. Dort liegen oft die Vaults.</p>
    </div>
    <div class="step"><h3>Fertig</h3><p>Zum Schluss meldet das Programm, wo es das Plugin installiert hat. Klicke auf <span class="ui">Obsidian öffnen</span> und mach weiter mit <strong>„Plugin in Obsidian einschalten“</strong> (Seite 8).</p></div>
  </div>
  <div class="avoid" style="display:grid;grid-template-columns:70mm 1fr;gap:6mm;align-items:center;margin-top:6mm">${art('guide-security', '')}${note('ok', 'Warum die Sicherheitsabfrage?', '<p>macOS fragt bei jedem Programm nach, das nicht aus dem App Store stammt. Das Installationsprogramm kopiert nur die drei Plugin-Dateien in deinen Vault und trägt das Plugin dort in die Plugin-Liste ein. Sonst verändert es nichts an deinem Mac. Die Erlaubnis gilt nur für dieses eine Programm.</p>')}</div>
</section>

<section class="chapter">
  <p class="kicker">Weg B</p>
  <h1 class="title">Installation unter Windows</h1>
  <div class="steps">
    <div class="step"><h3>Obsidian schließen</h3><p>Beende Obsidian vollständig, auch im Infobereich der Taskleiste.</p></div>
    <div class="step"><h3>ZIP-Datei entpacken</h3><p>Rechtsklick auf <code style="white-space:normal">${ZIP}</code> → <span class="ui">Alle extrahieren …</span> → <span class="ui">Extrahieren</span>.</p>
      ${note('warn', 'Wichtig', '<p>Starte das Programm <strong>nicht direkt aus der ZIP-Vorschau</strong>. Dann findet es die Plugin-Dateien nicht.</p>')}</div>
    <div class="step"><h3>Installationsprogramm starten</h3><p>Öffne im entpackten Ordner den Unterordner <span class="ui">Windows</span> und doppelklicke auf <span class="ui">Installieren.bat</span>. Erscheint ein blaues Fenster von Microsoft Defender SmartScreen, klicke auf <span class="ui">Weitere Informationen</span> und dann auf <span class="ui">Trotzdem ausführen</span>.</p>
      <div style="max-width:118mm;margin:3mm 0">${winSmartScreen}</div></div>
    <div class="step pb"><h3>Vault auswählen</h3><p>Das Konsolenfenster listet deine Vaults mit Nummern auf. Tippe die Nummer ein und drücke <kbd>Enter</kbd>. Mehrere Vaults trennst du mit Komma, zum Beispiel <code>1,2</code>.</p>
      <div style="margin:3mm 0">${winConsole}</div></div>
    <div class="step"><h3>Fenster schließen</h3><p>Nach „OK: installiert in …“ drückst du <kbd>Enter</kbd>. Weiter geht es mit <strong>„Plugin in Obsidian einschalten“</strong> (Seite 8).</p></div>
  </div>
</section>

<section class="chapter">
  <p class="kicker">Weg C</p>
  <h1 class="title">Installation von Hand</h1>
  <p class="lead">Ohne Installationsprogramm, auf jedem System: Du kopierst einen Ordner an die richtige Stelle.</p>
  <div class="steps">
    <div class="step"><h3>Plugin-Ordner finden</h3><p>Im entpackten Paket liegt <span class="ui">Plugin-Dateien/mindmap-notes</span> mit den drei Dateien <code>main.js</code>, <code>manifest.json</code> und <code>styles.css</code>.</p></div>
    <div class="step"><h3>Versteckte Ordner sichtbar machen</h3><p>Der Einstellungsordner <code>.obsidian</code> deines Vaults ist versteckt.</p>
      <ul><li><strong>Mac (Finder):</strong> im Vault-Ordner <kbd>⌘</kbd><kbd>⇧</kbd><kbd>.</kbd> drücken.</li>
      <li><strong>Windows (Explorer):</strong> <span class="ui">Ansicht</span> → <span class="ui">Einblenden</span> → <span class="ui">Ausgeblendete Elemente</span>.</li></ul></div>
    <div class="step"><h3>Ordner kopieren</h3><p>Kopiere den ganzen Ordner <code>mindmap-notes</code> nach <code>.obsidian/plugins/</code> in deinem Vault. Gibt es <code>plugins</code> noch nicht, lege ihn an.</p>
      <div class="tree" style="max-width:120mm"><span class="d">Mein Vault/</span>
├─ <span class="d">.obsidian/</span>
│  └─ <span class="d">plugins/</span>
│     └─ <span class="d">mindmap-notes/</span>   <span class="c">← hierher</span>
│        ├─ main.js
│        ├─ manifest.json
│        └─ styles.css
└─ Meine Notizen.md …</div></div>
    <div class="step"><h3>Obsidian neu starten</h3><p>Danach einschalten, wie auf der nächsten Seite beschrieben.</p></div>
  </div>
  ${note('tip', 'Wo liegt mein Vault?', '<p>In Obsidian unten links auf den Vault-Namen klicken → <strong>Vaults verwalten</strong>. Ein Rechtsklick auf einen Vault bietet <strong>Im Finder zeigen</strong> bzw. <strong>Im Explorer zeigen</strong>.</p>')}
</section>

<section class="chapter">
  <p class="kicker">Alle Wege</p>
  <h1 class="title">Plugin in Obsidian einschalten</h1>
  <p class="lead">Obsidian lädt Erweiterungen aus der Community erst, wenn du es einmal erlaubst. Das musst du pro Vault nur ein einziges Mal tun.</p>
  <div class="steps">
    <div class="step"><h3>Einstellungen öffnen</h3><p>Starte Obsidian und öffne den Vault. Klicke unten links auf das <strong>Zahnrad</strong> oder drücke <kbd>⌘</kbd><kbd>,</kbd> (Windows: <kbd>Strg</kbd><kbd>,</kbd>). Wähle links <span class="ui">Community-Plugins</span>.</p></div>
    <div class="step"><h3>Eingeschränkten Modus ausschalten</h3><p>Steht dort „Eingeschränkter Modus“, klicke auf <span class="ui">Community-Plugins aktivieren</span> und bestätige.</p>
      <div style="max-width:140mm;margin:3mm 0">${obsSettings('restricted')}</div></div>
    <div class="step pb"><h3>Mindmap Notes einschalten</h3><p>Unter <span class="ui">Installierte Plugins</span> erscheint <strong>Mindmap Notes</strong>. Der Schalter rechts muss violett (an) sein. Die Installationsprogramme schalten ihn schon für dich ein. Fehlt das Plugin in der Liste, klicke auf das Pfeil-Symbol ↻ zum Neuladen.</p>
      <div style="max-width:140mm;margin:3mm 0">${obsSettings('enabled')}</div></div>
  </div>
</section>

<section class="chapter">
  <p class="kicker">Geschafft</p>
  <h1 class="title">Deine erste Mindmap</h1>
  ${art('guide-success', 'wide')}
  <div class="steps">
    <div class="step"><h3>Neue Mindmap anlegen</h3><p>Klicke in der linken Leiste auf das Mindmap-Symbol ${tbIcon('mindmap')} oder öffne die Befehlspalette (<kbd>⌘</kbd><kbd>P</kbd> bzw. <kbd>Strg</kbd><kbd>P</kbd>) und wähle <span class="ui">Neue Mindmap erstellen</span>. Gib einen Namen ein.</p></div>
    <div class="step"><h3>Ideen sammeln</h3><p>Drücke <kbd>Tab</kbd> für ein Unterthema und <kbd>Enter</kbd> für ein Nachbarthema. Alles Weitere steht im <strong>Benutzerhandbuch</strong>.</p></div>
    <div class="step"><h3>Beispiel ansehen</h3><p>Ziehe den Ordner <span class="ui">Beispiel-Mindmaps/Solarstrom</span> (auf Englisch: <span class="ui">Solar Power</span>) in deinen Vault und öffne die Notiz darin: eine Lern-Mindmap zum Thema Solarstrom, die alle Funktionen zeigt.</p></div>
  </div>
  ${shot('empty', [100, 0, 1200, 480], '<b>So sieht eine neue, leere Mindmap aus.</b> Oben die Werkzeugleiste, links der Name der Mindmap.')}
</section>

<section class="chapter">
  <p class="kicker">Hilfe</p>
  <h1 class="title">Wenn etwas nicht klappt</h1>
  <table>
    <tr><th style="width:38%">Problem</th><th>Lösung</th></tr>
    <tr><td><b>Mac: „App ist beschädigt“ oder lässt sich nicht öffnen</b></td><td>Zuerst den Weg über <b>Datenschutz &amp; Sicherheit → Dennoch öffnen</b> nutzen (Seite 3). Hilft das nicht: Terminal öffnen und <code>xattr -cr</code>, ein Leerzeichen und dann das Programm ins Terminal-Fenster ziehen, <kbd>Enter</kbd>. Danach normal starten. Oder Weg C verwenden.</td></tr>
    <tr><td><b>Windows: Fenster schließt sich sofort</b></td><td>Das ZIP vorher vollständig entpacken (Rechtsklick → <b>Alle extrahieren</b>). Notfalls Weg C verwenden.</td></tr>
    <tr><td><b>Mindmap Notes fehlt unter „Installierte Plugins“</b></td><td>Prüfen, ob der Ordner <code>.obsidian/plugins/mindmap-notes</code> im <b>richtigen Vault</b> liegt und alle drei Dateien enthält. Dann in den Einstellungen auf ↻ klicken oder Obsidian neu starten.</td></tr>
    <tr><td><b>Mein Vault erscheint nicht in der Auswahl</b></td><td><b>Anderen Ordner auswählen …</b> (Mac) bzw. die letzte Nummer (Windows) wählen und den Vault-Ordner angeben.</td></tr>
    <tr><td><b>Eine Notiz öffnet sich als Text statt als Mindmap</b></td><td>Nur Notizen mit der Eigenschaft <code>mindmap-plugin</code> öffnen grafisch. Rechtsklick auf die Notiz → <b>Als Mindmap öffnen (und merken)</b>.</td></tr>
    <tr><td><b>iPad / iPhone</b></td><td>Das Plugin läuft auch mobil. Synchronisiere den Ordner <code>.obsidian/plugins/mindmap-notes</code> mit (z. B. über iCloud oder Obsidian Sync) und schalte das Plugin in den mobilen Einstellungen ein.</td></tr>
    <tr><td><b>Neue Version einspielen</b></td><td>Obsidian schließen und das neue Installationsprogramm genauso ausführen. Es ersetzt die alten Dateien, deine Mindmaps bleiben erhalten. Was sich geändert hat, steht in <b>Neuerungen.pdf</b>.</td></tr>
    <tr><td><b>Vorher hieß das Plugin „Simple Mindmap“</b></td><td>Einfach das neue Installationsprogramm ausführen. Es übernimmt deine Einstellungen und Farbpaletten und entfernt die alte Version. Bei Weg C: Simple Mindmap ausschalten, Mindmap Notes einschalten (übernimmt die Einstellungen), dann Simple Mindmap über das Papierkorb-Symbol entfernen. Deine Mindmaps bleiben unverändert.</td></tr>
    <tr><td><b>Plugin wieder entfernen</b></td><td>Einstellungen → Community-Plugins → bei Mindmap Notes auf das Papierkorb-Symbol. Deine Mindmaps bleiben als normale Markdown-Notizen erhalten.</td></tr>
  </table>
  ${note('ok', 'Alles eingerichtet?', '<p>Dann viel Freude mit deinen Mindmaps! Wie du sie bedienst, erklärt das <strong>Benutzerhandbuch</strong> Schritt für Schritt.</p>')}
</section>
`;

export const anleitung = page('Mindmap Notes – Installationsanleitung', 'Mindmap Notes · Installationsanleitung', body);
