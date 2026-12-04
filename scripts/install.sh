#!/bin/sh
# Baut das Plugin und kopiert es in einen Obsidian-Vault.
# Aufruf: sh scripts/install.sh "/Pfad/zum/Vault"
set -e
VAULT="$1"
if [ -z "$VAULT" ] || [ ! -d "$VAULT/.obsidian" ]; then
  echo "Bitte den Vault-Ordner angeben (der Ordner, der .obsidian enthält)." >&2
  exit 1
fi
cd "$(dirname "$0")/.."
npm run build
DEST="$VAULT/.obsidian/plugins/mindmap-notes"
OLD="$VAULT/.obsidian/plugins/simple-mindmap"
mkdir -p "$DEST"
cp main.js manifest.json styles.css "$DEST/"
# frühere Installation unter dem alten Namen „Simple Mindmap“ ablösen
if [ -d "$OLD" ]; then
  [ -f "$OLD/data.json" ] && [ ! -f "$DEST/data.json" ] && cp "$OLD/data.json" "$DEST/data.json"
  rm -rf "$OLD"
  LIST="$VAULT/.obsidian/community-plugins.json"
  [ -f "$LIST" ] && node -e '
    const fs = require("fs"), p = process.argv[1];
    const l = JSON.parse(fs.readFileSync(p, "utf8")).filter((id) => id !== "simple-mindmap");
    if (!l.includes("mindmap-notes")) l.push("mindmap-notes");
    fs.writeFileSync(p, JSON.stringify(l, null, 2));' "$LIST"
  echo "Alte Installation „Simple Mindmap“ abgelöst (Einstellungen übernommen)."
fi
echo "Installiert nach: $DEST"
echo "In Obsidian: Einstellungen → Community-Plugins → „Mindmap Notes“ aktivieren (vorher ggf. neu laden)."
