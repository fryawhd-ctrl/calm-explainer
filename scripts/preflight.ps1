<#
.SYNOPSIS
  Preflight check for the calm-explainer HyperFrames skill.
#>
$ErrorActionPreference = "SilentlyContinue"

# Refresh PATH from User + Machine registry so newly installed tools (e.g. FFmpeg via winget) resolve in current session
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
$machPath = [Environment]::GetEnvironmentVariable("Path", "Machine")
if ($userPath -or $machPath) {
  $env:Path = "$userPath;$machPath"
}

$failed = $false

function Check-Tool($name, $cmd, $hint) {
  $found = Get-Command $cmd -ErrorAction SilentlyContinue
  if ($found) {
    Write-Host "[OK]   $name -> $($found.Source)" -ForegroundColor Green
    return $true
  } else {
    Write-Host "[MISS] $name ($hint)" -ForegroundColor Red
    return $false
  }
}

Write-Host "=== calm-explainer Preflight ===" -ForegroundColor Cyan

# 1. Node.js >= 22
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if ($nodeCmd) {
  $ver = (& node -v).Trim()
  $major = [int]($ver.TrimStart('v').Split('.')[0])
  if ($major -ge 22) {
    Write-Host "[OK]   Node.js $ver" -ForegroundColor Green
  } else {
    Write-Host "[MISS] Node.js $ver found, but >= 22 is required" -ForegroundColor Red
    $failed = $true
  }
} else {
  Write-Host "[MISS] Node.js >= 22 not found" -ForegroundColor Red
  $failed = $true
}

# 2. FFmpeg & FFprobe
if (-not (Check-Tool "FFmpeg" "ffmpeg" "winget install --id Gyan.FFmpeg -e")) { $failed = $true }
if (-not (Check-Tool "FFprobe" "ffprobe" "ships with Gyan.FFmpeg")) { $failed = $true }

# 3. HyperFrames CLI (local node_modules or global)
$localHf = Join-Path (Get-Location) "node_modules\.bin\hyperframes.cmd"
if (Test-Path $localHf) {
  Write-Host "[OK]   HyperFrames CLI (local) -> $localHf" -ForegroundColor Green
} elseif (Get-Command hyperframes -ErrorAction SilentlyContinue) {
  Write-Host "[OK]   HyperFrames CLI (global)" -ForegroundColor Green
} else {
  Write-Host "[WARN] HyperFrames not in local node_modules (run: npm install hyperframes)" -ForegroundColor Yellow
}

# 4. Chrome
$chromePaths = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
)
$chrome = $chromePaths | Where-Object { Test-Path $_ } | Select-Object -First 1
if ($chrome) {
  Write-Host "[OK]   Chrome -> $chrome" -ForegroundColor Green
} else {
  Write-Host "[WARN] System Chrome not detected; HyperFrames may need 'npx hyperframes browser ensure'" -ForegroundColor Yellow
}

# 5. Edge TTS fallback check
$edgePkg = Join-Path (Get-Location) "node_modules\msedge-tts\package.json"
if (Test-Path $edgePkg) {
  Write-Host "[OK]   msedge-tts fallback available locally" -ForegroundColor Green
} else {
  Write-Host "[INFO] msedge-tts not in local node_modules (optional fallback: npm install msedge-tts)" -ForegroundColor DarkGray
}

if ($failed) {
  Write-Host "`nPreflight failed. Install missing required tools above and re-run." -ForegroundColor Red
  exit 1
}

Write-Host "`nPreflight passed." -ForegroundColor Green
exit 0
