// Mindmap Notes – Installationsprogramm für macOS (JavaScript for Automation).
// Wird mit osacompile zu „Mindmap Notes installieren.app“ übersetzt. Die Plugin-Dateien
// liegen im App-Paket unter Contents/Resources/mindmap-notes.
//
// Testmodus ohne Dialoge: SMM_TEST_VAULT=<Vault-Pfad> SMM_PLUGIN_SRC=<Ordner> osascript -l JavaScript installer.js

ObjC.import('Foundation');

const PLUGIN_ID = 'mindmap-notes';
/** Früherer Name des Plugins („Simple Mindmap“): wird beim Installieren abgelöst */
const OLD_ID = 'simple-mindmap';
const FILES = ['main.js', 'manifest.json', 'styles.css'];
const TITLE = 'Mindmap Notes installieren';

const app = Application.currentApplication();
app.includeStandardAdditions = true;

function env(name) {
  const v = $.NSProcessInfo.processInfo.environment.objectForKey(name);
  return v.isNil() ? '' : ObjC.unwrap(v);
}
function q(s) {
  return "'" + String(s).replace(/'/g, "'\\''") + "'";
}
function exists(path) {
  return $.NSFileManager.defaultManager.fileExistsAtPath(path);
}
function readText(path) {
  if (!exists(path)) return null;
  const s = $.NSString.stringWithContentsOfFileEncodingError(path, $.NSUTF8StringEncoding, null);
  return s.isNil() ? null : ObjC.unwrap(s);
}
function writeText(path, text) {
  const ok = $(text).writeToFileAtomicallyEncodingError(path, true, $.NSUTF8StringEncoding, null);
  if (!ok) throw new Error('Konnte nicht schreiben: ' + path);
}
function home() {
  return ObjC.unwrap($.NSHomeDirectory());
}
function basename(p) {
  return p.replace(/\/+$/, '').split('/').pop();
}

/** Alle Vaults, die Obsidian kennt (zuletzt benutzte zuerst). */
function knownVaults() {
  const raw = readText(home() + '/Library/Application Support/obsidian/obsidian.json');
  if (!raw) return [];
  try {
    const vaults = JSON.parse(raw).vaults || {};
    return Object.keys(vaults)
      .map((k) => vaults[k])
      .filter((v) => v && v.path && exists(v.path))
      .sort((a, b) => (b.ts || 0) - (a.ts || 0))
      .map((v) => v.path);
  } catch (e) {
    return [];
  }
}

/** Plugin in einen Vault kopieren und in der Plugin-Liste einschalten. */
function installInto(vault, src) {
  const cfg = vault + '/.obsidian';
  if (!exists(cfg)) throw new Error('„' + basename(vault) + '“ ist kein Obsidian-Vault (Ordner .obsidian fehlt).');
  const dest = cfg + '/plugins/' + PLUGIN_ID;
  app.doShellScript('mkdir -p ' + q(dest));
  for (const f of FILES) {
    if (!exists(src + '/' + f)) throw new Error('Datei fehlt im Installationspaket: ' + f);
    app.doShellScript('cp -f ' + q(src + '/' + f) + ' ' + q(dest + '/' + f));
  }
  // Ältere Installation unter dem früheren Namen ablösen: Einstellungen (Paletten usw.) übernehmen,
  // alten Plugin-Ordner entfernen, damit nicht zwei Mindmap-Plugins gleichzeitig laufen.
  const oldDir = cfg + '/plugins/' + OLD_ID;
  if (exists(oldDir)) {
    if (exists(oldDir + '/data.json') && !exists(dest + '/data.json')) {
      app.doShellScript('cp -f ' + q(oldDir + '/data.json') + ' ' + q(dest + '/data.json'));
    }
    app.doShellScript('rm -rf ' + q(oldDir));
  }
  // in community-plugins.json eintragen, damit das Plugin eingeschaltet ist
  const listPath = cfg + '/community-plugins.json';
  let list = [];
  const raw = readText(listPath);
  if (raw && raw.trim()) {
    try {
      list = JSON.parse(raw);
    } catch (e) {
      list = null; // unbekanntes Format: lieber nicht anfassen
    }
  }
  if (Array.isArray(list)) {
    const next = list.filter((id) => id !== OLD_ID);
    if (next.indexOf(PLUGIN_ID) < 0) next.push(PLUGIN_ID);
    if (JSON.stringify(next) !== JSON.stringify(list)) writeText(listPath, JSON.stringify(next, null, 2));
  }
  return dest;
}

function obsidianRunning() {
  try {
    app.doShellScript('pgrep -x Obsidian');
    return true;
  } catch (e) {
    return false; // pgrep findet nichts → Fehlercode 1
  }
}

function dialog(text, buttons, defaultButton, icon) {
  try {
    return app.displayDialog(text, {
      withTitle: TITLE,
      buttons: buttons,
      defaultButton: defaultButton,
      withIcon: icon || 'note',
    }).buttonReturned;
  } catch (e) {
    return null; // Abbrechen
  }
}

function run() {
  // ── Testmodus (für die Entwicklung) ──
  const testVault = env('SMM_TEST_VAULT');
  if (testVault) {
    return 'OK ' + installInto(testVault, env('SMM_PLUGIN_SRC'));
  }

  const src = app.pathTo(this).toString().replace(/\/$/, '') + '/Contents/Resources/' + PLUGIN_ID;
  if (!exists(src + '/main.js')) {
    dialog('Die Plugin-Dateien wurden im Installationsprogramm nicht gefunden. Bitte das ZIP erneut entpacken.', ['OK'], 'OK', 'stop');
    return;
  }

  const start = dialog(
    'Dieses Programm installiert das Obsidian-Plugin „Mindmap Notes“ in einen oder mehrere deiner Obsidian-Vaults.\n\nDeine Notizen werden dabei nicht verändert.',
    ['Abbrechen', 'Weiter'],
    'Weiter',
  );
  if (start !== 'Weiter') return;

  while (obsidianRunning()) {
    const b = dialog(
      'Obsidian ist noch geöffnet.\n\nBitte beende Obsidian jetzt (in Obsidian: ⌘Q) und klicke dann auf „Weiter“.',
      ['Abbrechen', 'Weiter'],
      'Weiter',
      'caution',
    );
    if (b !== 'Weiter') return;
    delay(1);
  }

  const OTHER = 'Anderen Ordner auswählen …';
  const vaults = knownVaults();
  let chosen = [];
  if (vaults.length) {
    const labels = vaults.map((p) => basename(p) + '   —   ' + p.replace(home(), '~'));
    const pick = app.chooseFromList(labels.concat([OTHER]), {
      withTitle: TITLE,
      withPrompt: 'In welchen Vault soll Mindmap Notes installiert werden?\n(Mehrfachauswahl mit gedrückter ⌘-Taste)',
      defaultItems: [labels[0]],
      okButtonName: 'Installieren',
      cancelButtonName: 'Abbrechen',
      multipleSelectionsAllowed: true,
    });
    if (pick === false) return;
    for (const label of pick) {
      if (label === OTHER) chosen.push(null);
      else chosen.push(vaults[labels.indexOf(label)]);
    }
  } else {
    chosen.push(null);
  }

  chosen = chosen.map((v) => {
    if (v) return v;
    try {
      return app
        .chooseFolder({ withPrompt: 'Wähle den Ordner deines Obsidian-Vaults (der Ordner, der deine Notizen enthält):' })
        .toString();
    } catch (e) {
      return null;
    }
  }).filter((v) => v);
  if (!chosen.length) return;

  const done = [];
  const errors = [];
  for (const v of chosen) {
    try {
      installInto(v.replace(/\/$/, ''), src);
      done.push(basename(v));
    } catch (e) {
      errors.push(e.message);
    }
  }

  if (errors.length && !done.length) {
    dialog('Die Installation hat nicht geklappt:\n\n' + errors.join('\n'), ['OK'], 'OK', 'stop');
    return;
  }
  const msg =
    'Fertig! Mindmap Notes ist installiert in:\n• ' + done.join('\n• ') +
    (errors.length ? '\n\nNicht installiert:\n' + errors.join('\n') : '') +
    '\n\nLetzter Schritt in Obsidian:\nEinstellungen → Community-Plugins → „Eingeschränkten Modus“ ausschalten (falls noch an) und prüfen, dass „Mindmap Notes“ eingeschaltet ist.';
  const b = dialog(msg, ['Schließen', 'Obsidian öffnen'], 'Obsidian öffnen');
  if (b === 'Obsidian öffnen') {
    try {
      app.doShellScript('open -a Obsidian');
    } catch (e) {}
  }
}
