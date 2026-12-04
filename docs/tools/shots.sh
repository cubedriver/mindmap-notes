#!/bin/sh
# Bildschirmfotos der echten Mindmap-Oberfläche für Anleitung und Handbuch.
# Ohne Argumente alle, sonst nur die genannten:  sh docs/tools/shots.sh help helpbasics
set -e
cd "$(dirname "$0")/../.."
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
OUT=docs/img/shots
mkdir -p "$OUT"
PROFILE=$(mktemp -d)
npx esbuild docs/tools/shot.ts --bundle --format=iife --target=es2022 --outfile=docs/tools/shot.js --log-level=warning
BASE="file://$PWD/docs/tools/shot.html"
ONLY=" $* "
shot() { # name breite höhe query
  case "$ONLY" in "  ") ;; *" $1 "*) ;; *) return 0 ;; esac
  rm -f "$OUT/$1.png"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --no-first-run --user-data-dir="$PROFILE" \
    --force-device-scale-factor=2 --window-size="$2,$3" --virtual-time-budget=2500 \
    --screenshot="$PWD/$OUT/$1.png" "$BASE?$4&h=$3" >/dev/null 2>&1 < /dev/null &
  pid=$!
  # Chrome beendet sich nach dem Foto nicht immer von selbst → warten, dann beenden
  i=0
  while [ $i -lt 60 ] && [ ! -s "$OUT/$1.png" ]; do sleep 0.5; i=$((i + 1)); done
  sleep 1
  kill $pid 2>/dev/null; wait $pid 2>/dev/null
  echo "$1"
}
shot overview      1400 820 "theme=classic"
shot select        1400 820 "theme=classic&select=Budget"
shot edit          1400 820 "theme=classic&action=edit&edit=Unterkunft&caret=5"
shot gallery       1400 900 "theme=classic&action=gallery"
shot style         1400 820 "theme=classic&select=Budget&action=style"
shot note          1400 820 "theme=classic&select=Ideen&action=note"
shot export        1400 820 "theme=classic&action=export"
shot outline       1400 820 "theme=classic&action=outline&select=Packliste"
shot focus         1400 820 "theme=classic&select=Reiseziel&action=focus"
shot borders       1400 820 "theme=pastel&settings=%22branchBorders%22:true"
shot night         1400 820 "theme=night"
shot capsule       1400 820 "theme=capsule"
shot moved         1400 820 "theme=classic&settings=%22nodes%22:%7B%22Urlaubsplanung%20/%20Budget%22:%7B%22x%22:-60,%22y%22:170%7D%7D"
shot empty         1400 820 "theme=classic&md=empty&title=Mindmap"
shot tip           1400 820 "theme=classic&action=tip&tip=Unterthema"
shot textbox       1400 820 "theme=classic&texts=1&select=textbox"
shot textedit      1400 820 "theme=classic&texts=1&action=textedit&word=Budget"
shot format        1400 820 "theme=classic&texts=1&select=textbox&action=format"
shot formatnode    1400 820 "theme=classic&select=Reiseziel&action=format&settings=%22nodes%22:%7B%22Urlaubsplanung%20/%20Reiseziel%22:%7B%22fs%22:%22l%22,%22tc%22:%22%232F4FA8%22%7D%7D"
shot palette       1400 900 "theme=classic&action=palette"
shot elbar         1400 820 "theme=classic&learn=1&select=Kroatien"
shot multi         1400 820 "theme=classic&action=multi&multi=Portugal,Norwegen,Kroatien"
shot group         1400 820 "theme=classic&groups=1&action=group"
shot anchored      1400 820 "theme=classic&texts=2&select=textbox"
shot card          1400 820 "theme=classic&learn=1&action=card&card=Kroatien"
shot explainall    1400 820 "theme=classic&learn=1&action=explain-all"
shot relation      1400 820 "theme=classic&learn=1&action=relation"
shot help          1400 820 "theme=classic&learn=1&select=Kroatien&help=1&action=helpcard&key=relation"
shot helpbasics    1400 820 "theme=classic&help=1&action=helpcard&key=canvas"
shot helplang      1400 820 "theme=classic&help=1&lang=en&select=Budget&action=helpcard&key=lang"
# Bilder für die englische README (englische Oberfläche, englische Reise-Mindmap)
shot readme-overview 1400 820 "theme=classic&lang=en&md=trip-en&title=Trip%20Planning"
shot readme-explain  1400 820 "theme=classic&lang=en&md=trip-en&title=Trip%20Planning&action=explain-all"
shot readme-gallery  1400 900 "theme=classic&lang=en&md=trip-en&title=Trip%20Planning&action=gallery"
shot readme-night    1400 820 "theme=night&lang=en&md=trip-en&title=Trip%20Planning"
rm -rf "$PROFILE"
