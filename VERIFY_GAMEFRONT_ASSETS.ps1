$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$paths = @(
  'public/gamefront/v1/echo/echo-arrival.webp',
  'public/gamefront/v1/echo/echo-investigation.webp',
  'public/gamefront/v1/echo/echo-fracture.webp',
  'public/gamefront/v1/echo/echo-rebuild.webp',
  'public/gamefront/v1/echo/echo-escape.webp',
  'public/gamefront/v1/worlds/signal-city-master.webp',
  'public/gamefront/v1/worlds/bloom-station-master.webp',
  'public/gamefront/v1/portals/reality-portal.webp',
  'public/gamefront/v1/belief/belief-core.webp',
  'public/gamefront/v1/interactables/campaign-transmitter.webp',
  'public/gamefront/v1/interactables/festival-stage.webp',
  'public/gamefront/v1/interactables/commercial-district.webp',
  'public/gamefront/v1/effects/fracture-overlay.png'
)
$missing = @()
foreach ($relative in $paths) {
  $full = Join-Path $root $relative
  if (-not (Test-Path $full)) { $missing += $relative }
}
if ($missing.Count -gt 0) {
  Write-Host 'Missing assets:' -ForegroundColor Red
  $missing | ForEach-Object { Write-Host " - $_" -ForegroundColor Red }
  exit 1
}
Write-Host "PASS: $($paths.Count)/$($paths.Count) gamefront assets found." -ForegroundColor Green
Get-Item ($paths | ForEach-Object { Join-Path $root $_ }) |
  Select-Object Name, Length, FullName |
  Format-Table -AutoSize
