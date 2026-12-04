# Mindmap Notes – Installationsprogramm für Windows (PowerShell 5.1 oder neuer).
# Start über "Installieren.bat" (Doppelklick). Die Plugin-Dateien liegen im Ordner
# "Plugin-Dateien\mindmap-notes" neben dem Ordner "Windows".

$ErrorActionPreference = 'Stop'
$PluginId = 'mindmap-notes'
# Frueherer Name des Plugins ("Simple Mindmap"): wird beim Installieren abgeloest
$OldId = 'simple-mindmap'
$Files = @('main.js', 'manifest.json', 'styles.css')
$Src = Join-Path (Split-Path $PSScriptRoot -Parent) "Plugin-Dateien\$PluginId"

function Pause-End { Write-Host ''; Read-Host 'Zum Schliessen die Eingabetaste druecken' | Out-Null }

Write-Host ''
Write-Host '  Mindmap Notes - Installation fuer Obsidian' -ForegroundColor Cyan
Write-Host '  ============================================' -ForegroundColor Cyan
Write-Host ''

foreach ($f in $Files) {
  if (-not (Test-Path (Join-Path $Src $f))) {
    Write-Host "  Datei fehlt: $Src\$f" -ForegroundColor Red
    Write-Host '  Bitte das ZIP vollstaendig entpacken und erneut starten.'
    Pause-End; exit 1
  }
}

# Obsidian muss geschlossen sein
while (Get-Process -Name 'Obsidian' -ErrorAction SilentlyContinue) {
  Write-Host '  Obsidian ist noch geoeffnet. Bitte Obsidian jetzt schliessen.' -ForegroundColor Yellow
  $a = Read-Host '  Danach die Eingabetaste druecken (oder A + Eingabe fuer Abbrechen)'
  if ($a -match '^[aA]') { exit 0 }
}

# Bekannte Vaults aus Obsidians Einstellungen lesen
$vaults = @()
$cfg = Join-Path $env:APPDATA 'obsidian\obsidian.json'
if (Test-Path $cfg) {
  try {
    $json = Get-Content $cfg -Raw -Encoding UTF8 | ConvertFrom-Json
    $vaults = @($json.vaults.PSObject.Properties | ForEach-Object { $_.Value } |
      Where-Object { $_.path -and (Test-Path $_.path) } |
      Sort-Object -Property ts -Descending | ForEach-Object { $_.path })
  } catch { $vaults = @() }
}

$chosen = @()
if ($vaults.Count -gt 0) {
  Write-Host '  In welchen Vault soll Mindmap Notes installiert werden?'
  Write-Host ''
  for ($i = 0; $i -lt $vaults.Count; $i++) {
    Write-Host ("   [{0}]  {1}" -f ($i + 1), (Split-Path $vaults[$i] -Leaf)) -ForegroundColor White
    Write-Host ("        {0}" -f $vaults[$i]) -ForegroundColor DarkGray
  }
  Write-Host ("   [{0}]  Anderen Ordner angeben ..." -f ($vaults.Count + 1))
  Write-Host ''
  $answer = Read-Host '  Nummer eingeben (mehrere mit Komma, z. B. 1,2)'
  foreach ($part in ($answer -split '[,; ]+' | Where-Object { $_ })) {
    $n = 0
    if ([int]::TryParse($part, [ref]$n)) {
      if ($n -ge 1 -and $n -le $vaults.Count) { $chosen += $vaults[$n - 1] }
      elseif ($n -eq $vaults.Count + 1) { $chosen += '' }
    }
  }
} else {
  Write-Host '  Es wurde kein Obsidian-Vault gefunden.'
  $chosen += ''
}

$chosen = @($chosen | ForEach-Object {
  if ($_) { $_ } else {
    $p = Read-Host '  Pfad zum Vault-Ordner (z. B. C:\Users\Name\Documents\Notizen)'
    $p.Trim().Trim('"')
  }
} | Where-Object { $_ })

if ($chosen.Count -eq 0) { Write-Host '  Nichts ausgewaehlt - abgebrochen.'; Pause-End; exit 0 }

$ok = @()
foreach ($vault in $chosen) {
  try {
    $obs = Join-Path $vault '.obsidian'
    if (-not (Test-Path $obs)) { throw "'$vault' ist kein Obsidian-Vault (Ordner .obsidian fehlt)." }
    $dest = Join-Path $obs "plugins\$PluginId"
    New-Item -ItemType Directory -Force -Path $dest | Out-Null
    foreach ($f in $Files) { Copy-Item -Force (Join-Path $Src $f) (Join-Path $dest $f) }

    # Aeltere Installation unter dem frueheren Namen abloesen: Einstellungen uebernehmen,
    # alten Plugin-Ordner entfernen, damit nicht zwei Mindmap-Plugins gleichzeitig laufen.
    $oldDir = Join-Path $obs "plugins\$OldId"
    if (Test-Path $oldDir) {
      $oldData = Join-Path $oldDir 'data.json'
      $newData = Join-Path $dest 'data.json'
      if ((Test-Path $oldData) -and -not (Test-Path $newData)) { Copy-Item -Force $oldData $newData }
      Remove-Item -Recurse -Force $oldDir
    }

    # Plugin in community-plugins.json einschalten
    $listPath = Join-Path $obs 'community-plugins.json'
    $list = @()
    $valid = $true
    if (Test-Path $listPath) {
      $raw = Get-Content $listPath -Raw -Encoding UTF8
      if ($raw -and $raw.Trim()) {
        try { $parsed = ConvertFrom-Json -InputObject $raw; $list = @($parsed | ForEach-Object { $_ }) } catch { $valid = $false }
      }
    }
    if ($valid -and (($list -notcontains $PluginId) -or ($list -contains $OldId))) {
      $list = @($list | Where-Object { $_ -ne $OldId })
      $list += $PluginId
      $text = ConvertTo-Json -InputObject @($list)
      [System.IO.File]::WriteAllText($listPath, $text, (New-Object System.Text.UTF8Encoding($false)))
    }
    $ok += (Split-Path $vault -Leaf)
    Write-Host "  OK: installiert in $dest" -ForegroundColor Green
  } catch {
    Write-Host "  Fehler: $($_.Exception.Message)" -ForegroundColor Red
  }
}

if ($ok.Count -gt 0) {
  Write-Host ''
  Write-Host '  Fertig! Letzter Schritt in Obsidian:' -ForegroundColor Cyan
  Write-Host '  Einstellungen -> Community-Plugins -> "Eingeschraenkten Modus" ausschalten'
  Write-Host '  (falls noch an) und pruefen, dass "Mindmap Notes" eingeschaltet ist.'
}
Pause-End
