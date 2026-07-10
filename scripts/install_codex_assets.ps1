param(
  [string]$WorkspaceRoot = ""
)

$ErrorActionPreference = "Stop"

$defaultPmFolder = "PM" + [char]0x6587 + [char]0x4EF6
if ([string]::IsNullOrWhiteSpace($WorkspaceRoot)) {
  $WorkspaceRoot = Join-Path (Join-Path "D:\" $defaultPmFolder) "Codex"
}

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$sourceRoot = Join-Path $repoRoot "codex"

if (-not (Test-Path $sourceRoot)) {
  throw "Cannot find codex asset folder: $sourceRoot"
}

$workspaceRootFull = [System.IO.Path]::GetFullPath($WorkspaceRoot)
$codexHome = if ($env:CODEX_HOME) { $env:CODEX_HOME } else { Join-Path $env:USERPROFILE ".codex" }
$globalSkills = Join-Path $codexHome "skills"

New-Item -ItemType Directory -Force -Path $workspaceRootFull | Out-Null
New-Item -ItemType Directory -Force -Path $globalSkills | Out-Null

foreach ($folder in @("memory", "skills", "scripts")) {
  $src = Join-Path $sourceRoot $folder
  if (Test-Path $src) {
    $dst = Join-Path $workspaceRootFull $folder
    if (Test-Path $dst) {
      Remove-Item -LiteralPath $dst -Recurse -Force
    }
    Copy-Item -LiteralPath $src -Destination $dst -Recurse -Force
  }
}

$workspaceSkills = Join-Path $workspaceRootFull "skills"
if (-not (Test-Path $workspaceSkills)) {
  throw "Installed workspace skills folder missing: $workspaceSkills"
}

Get-ChildItem -LiteralPath $workspaceSkills -Directory | ForEach-Object {
  $skillDst = Join-Path $globalSkills $_.Name
  if (Test-Path $skillDst) {
    Remove-Item -LiteralPath $skillDst -Recurse -Force
  }
  Copy-Item -LiteralPath $_.FullName -Destination $skillDst -Recurse -Force
}

$skillFiles = @()
$skillFiles += Get-ChildItem -LiteralPath $workspaceSkills -Recurse -Filter "SKILL.md"
$skillFiles += Get-ChildItem -LiteralPath $globalSkills -Recurse -Filter "SKILL.md"

foreach ($file in $skillFiles) {
  $text = Get-Content -LiteralPath $file.FullName -Raw -Encoding UTF8
  $text = [regex]::Replace(
    $text,
    "[A-Za-z]:\\PM[^\r\n`]*?\\Codex",
    { param($match) $workspaceRootFull }
  )
  Set-Content -LiteralPath $file.FullName -Value $text -Encoding UTF8
}

$termDb = Join-Path $workspaceRootFull "memory\terms\ro_search_index_current.sqlite"
$langSkill = Join-Path $globalSkills "lang-localization\SKILL.md"
$excelSkill = Join-Path $globalSkills "excel-localization\SKILL.md"

if (-not (Test-Path $termDb)) {
  throw "RO termbase not found after install: $termDb"
}
if (-not (Test-Path $langSkill)) {
  throw "lang-localization skill not installed: $langSkill"
}
if (-not (Test-Path $excelSkill)) {
  throw "excel-localization skill not installed: $excelSkill"
}

Write-Host "Codex localization assets installed."
Write-Host "Workspace root: $workspaceRootFull"
Write-Host "Codex home: $codexHome"
Write-Host "Global skills: $globalSkills"
Write-Host "RO termbase: $termDb"
