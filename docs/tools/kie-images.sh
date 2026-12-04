#!/bin/sh
# Erzeugt die Illustrationen für Anleitung und Handbuch über kie.ai (Modell google/nano-banana).
# Aufruf:  KIE_API_KEY=… sh docs/tools/kie-images.sh   (oder vorher: export KIE_API_KEY=…)
# Liest docs/tools/prompts.tsv (Dateiname <TAB> Seitenverhältnis <TAB> Prompt) und legt die
# Bilder in docs/img/ai/ ab. Vorhandene Bilder werden übersprungen.
set -u
cd "$(dirname "$0")/../.."
if [ -z "${KIE_API_KEY:-}" ]; then
  echo "KIE_API_KEY ist nicht gesetzt."
  echo "Bitte zuerst deinen echten Schluessel von kie.ai eintragen:  export KIE_API_KEY=...  und das Skript erneut starten."
  exit 2
fi
API=https://api.kie.ai/api/v1
AUTH="Authorization: Bearer $KIE_API_KEY"
OUT=docs/img/ai
mkdir -p "$OUT"
STYLE="Flat vector illustration, soft pastel palette with violet accents, clean off-white background, generous empty space, minimal, friendly, modern editorial style. Absolutely no text, no letters, no numbers, no logos, no watermarks."

credits=$(curl -sS "$API/chat/credit" -H "$AUTH" | jq -r '.data // empty')
echo "Guthaben vorher: ${credits:-unbekannt} Credits"

tasks=""
while IFS="$(printf '\t')" read -r name ratio prompt; do
  [ -z "$name" ] && continue
  case "$name" in \#*) continue ;; esac
  if [ -s "$OUT/$name.png" ]; then echo "vorhanden: $name"; continue; fi
  body=$(jq -n --arg p "$prompt $STYLE" --arg r "$ratio" \
    '{model:"google/nano-banana", input:{prompt:$p, output_format:"png", aspect_ratio:$r}}')
  res=$(curl -sS -X POST "$API/jobs/createTask" -H "$AUTH" -H "Content-Type: application/json" -d "$body")
  id=$(printf '%s' "$res" | jq -r 'select(.code==200) | .data.taskId // empty')
  if [ -z "$id" ]; then echo "FEHLER beim Anlegen von $name: $(printf '%s' "$res" | jq -r '.msg')"; continue; fi
  echo "gestartet: $name"
  tasks="$tasks $name:$id"
  sleep 0.6
done < docs/tools/prompts.tsv

for t in $tasks; do
  name=${t%%:*}; id=${t#*:}
  i=0
  while [ $i -lt 90 ]; do
    r=$(curl -sS "$API/jobs/recordInfo?taskId=$id" -H "$AUTH")
    state=$(printf '%s' "$r" | jq -r '.data.state // empty')
    if [ "$state" = success ]; then
      url=$(printf '%s' "$r" | jq -r '.data.resultJson | fromjson | .resultUrls[0]')
      curl -sS -o "$OUT/$name.png" "$url" && echo "fertig: $name"
      break
    elif [ "$state" = fail ]; then
      echo "FEHLGESCHLAGEN: $name – $(printf '%s' "$r" | jq -r '.data.failMsg')"
      break
    fi
    i=$((i + 1)); sleep 3
  done
done

credits=$(curl -sS "$API/chat/credit" -H "$AUTH" | jq -r '.data // empty')
echo "Guthaben nachher: ${credits:-unbekannt} Credits"
echo "KIE-FERTIG"
