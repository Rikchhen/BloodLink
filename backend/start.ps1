param([switch]$Demo, [switch]$LocalMail, [switch]$LocalPhone, [switch]$LocalEmail)
$ErrorActionPreference = 'Stop'
$nodeCommand = Get-Command node -ErrorAction SilentlyContinue
if ($nodeCommand) { $nodePath = $nodeCommand.Source }
else { $nodePath = Join-Path $env:USERPROFILE '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe' }
if (-not (Test-Path -LiteralPath $nodePath)) { throw 'Install Node.js 24 LTS, then run this task again.' }

if ($Demo) { $env:BLOODLINK_DEMO = 'true' }
if ($LocalMail) { $env:BLOODLINK_MAIL_MODE = 'local' }
if ($LocalPhone) { $env:BLOODLINK_PHONE_MODE = 'local' }
if ($LocalEmail) { $env:BLOODLINK_EMAIL_MODE = 'local' }

# node:sqlite is built in from Node 24 but still experimental on 22, where it
# needs a flag. Detect rather than assume, so this runs on either.
$nodeMajor = [int](( & $nodePath --version ) -replace '^v(\d+)\..*', '$1')
$nodeArgs = @()
if ($nodeMajor -lt 24) {
  Write-Output "Node $nodeMajor detected - enabling --experimental-sqlite (Node 24 is recommended)."
  $nodeArgs += '--experimental-sqlite'
}
$nodeArgs += (Join-Path $PSScriptRoot 'server.mjs')

# Say which email mode is live, so a missing code is never a mystery.
if ($env:GMAIL_USER -and $env:GMAIL_APP_PASSWORD) {
  Write-Output "Email: sending for real through $($env:GMAIL_USER)"
} elseif ($env:BLOODLINK_EMAIL_MODE -eq 'local') {
  Write-Output 'Email: LOCAL mode - codes go to backend/data/email-outbox, nothing is sent.'
} else {
  Write-Output 'Email: NOT configured - email verification will return 503.'
}

try {
  $health = Invoke-RestMethod -Uri 'http://127.0.0.1:5050/api/health' -TimeoutSec 2
  if ($health.success -and $health.data.status -eq 'ok') {
    Write-Output 'BloodLink backend ready (already running).'
    exit 0
  }
} catch { }

& $nodePath @nodeArgs
exit $LASTEXITCODE
