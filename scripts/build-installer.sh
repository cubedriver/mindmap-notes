#!/bin/sh
# Baut das Installationspaket für andere Rechner:
#   dist/Mindmap-Notes-Installation-<version>.zip
#     Mac/Mindmap Notes installieren.app     (Doppelklick)
#     Windows/Installieren.bat + installer.ps1 (Doppelklick auf die .bat)
#     Plugin-Dateien/mindmap-notes/          (für die manuelle Installation)
#     Beispiel-Mindmaps/Solarstrom/           (Lern-Mindmap mit allen Funktionen, deutsch, in den Vault ziehen)
#     Beispiel-Mindmaps/Solar Power/          (dieselbe Mindmap auf Englisch)
#     Installationsanleitung.pdf, Benutzerhandbuch.pdf, Neuerungen.pdf (falls in docs/ vorhanden)
set -e
cd "$(dirname "$0")/.."
VERSION=$(node -p "require('./manifest.json').version")
npm run build >/dev/null

STAGE="dist/Mindmap-Notes-Installation"
rm -rf "$STAGE"
mkdir -p "$STAGE/Mac" "$STAGE/Windows" "$STAGE/Plugin-Dateien/mindmap-notes"
cp main.js manifest.json styles.css "$STAGE/Plugin-Dateien/mindmap-notes/"

# macOS: JavaScript-for-Automation-App mit eingebetteten Plugin-Dateien
APP="$STAGE/Mac/Mindmap Notes installieren.app"
osacompile -l JavaScript -o "$APP" installer/mac/installer.js < /dev/null
mkdir -p "$APP/Contents/Resources/mindmap-notes"
cp main.js manifest.json styles.css "$APP/Contents/Resources/mindmap-notes/"
if [ -f installer/mac/applet.icns ]; then cp installer/mac/applet.icns "$APP/Contents/Resources/applet.icns"; fi
/usr/libexec/PlistBuddy -c "Set :CFBundleName Mindmap Notes installieren" "$APP/Contents/Info.plist" 2>/dev/null || true
/usr/libexec/PlistBuddy -c "Add :CFBundleIdentifier string local.mindmap-notes.installer" "$APP/Contents/Info.plist" 2>/dev/null || \
  /usr/libexec/PlistBuddy -c "Set :CFBundleIdentifier local.mindmap-notes.installer" "$APP/Contents/Info.plist"
/usr/libexec/PlistBuddy -c "Add :CFBundleShortVersionString string $VERSION" "$APP/Contents/Info.plist" 2>/dev/null || true
# Paket wurde verändert → neu (ad hoc) signieren, sonst meldet macOS „beschädigt“
codesign --force --deep --sign - "$APP"

# Windows: Zeilenenden CRLF, PowerShell-Skript mit UTF-8-BOM
perl -pe 's/\r?\n/\r\n/' installer/windows/Installieren.bat > "$STAGE/Windows/Installieren.bat"
{ printf '\357\273\277'; perl -pe 's/\r?\n/\r\n/' installer/windows/installer.ps1; } > "$STAGE/Windows/installer.ps1"

# Beispiel-Mindmaps (deutsch und englisch): Notiz und eingebettetes Bild gehören jeweils zusammen in den Vault
mkdir -p "$STAGE/Beispiel-Mindmaps"
cp -R Beispiele/Solarstrom "Beispiele/Solar Power" "$STAGE/Beispiel-Mindmaps/"

for f in Installationsanleitung.pdf Benutzerhandbuch.pdf Neuerungen.pdf; do
  if [ -f "docs/$f" ]; then cp "docs/$f" "$STAGE/$f"; fi
done

ZIP="dist/Mindmap-Notes-Installation-$VERSION.zip"
rm -f "$ZIP"
ditto -c -k --norsrc --noextattr --keepParent "$STAGE" "$ZIP"
echo "Fertig: $ZIP"
