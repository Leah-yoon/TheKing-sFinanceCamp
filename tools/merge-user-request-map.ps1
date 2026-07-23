param(
  [Parameter(Mandatory = $true)]
  [string]$BaseTsv,

  [Parameter(Mandatory = $true)]
  [string]$UserTsv,

  [Parameter(Mandatory = $true)]
  [string]$OutputTsv
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Split-Row([string]$Line) {
  return $Line -split "`t", -1
}

function Join-Row([string[]]$Cells) {
  return ($Cells -join "`t")
}

function Get-Key([string[]]$Cells) {
  return (($Cells[0..3]) -join "`t")
}

function Normalize-Text([string]$Value) {
  if ($null -eq $Value) { return "" }
  return ($Value.ToLowerInvariant() -replace "[\s\p{P}\p{S}]+", " ").Trim()
}

function Get-Tokens([string[]]$Cells) {
  $text = Normalize-Text (($Cells[0..3]) -join " ")
  if (-not $text) { return @() }
  return @($text -split " " | Where-Object { $_.Length -gt 0 })
}

function Get-SimilarityScore([string[]]$Candidate, [string[]]$Base) {
  $score = 0
  if ($Candidate[0] -eq $Base[0]) { $score += 100 }
  if ($Candidate[2] -eq $Base[2]) { $score += 30 }

  $candidateTokens = Get-Tokens $Candidate
  $baseTokens = Get-Tokens $Base
  foreach ($token in $candidateTokens) {
    if ($baseTokens -contains $token) {
      $score += [Math]::Min(12, [Math]::Max(2, $token.Length))
    }
  }

  return $score
}

function Find-BestBaseRow([string[]]$Candidate, [object[]]$BaseRows) {
  $best = $null
  $bestScore = -1
  foreach ($row in $BaseRows) {
    $score = Get-SimilarityScore $Candidate $row
    if ($score -gt $bestScore) {
      $bestScore = $score
      $best = $row
    }
  }
  return $best
}

$basePath = (Resolve-Path -LiteralPath $BaseTsv).Path
$userPath = (Resolve-Path -LiteralPath $UserTsv).Path
$outputDir = (Resolve-Path -LiteralPath (Split-Path -Parent $OutputTsv)).Path
$outputPath = Join-Path $outputDir (Split-Path -Leaf $OutputTsv)
$workspaceRoot = (Resolve-Path -LiteralPath ".").Path

if (-not $outputPath.StartsWith($workspaceRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
  throw "Output path must stay inside the workspace."
}

$baseLines = [System.IO.File]::ReadAllLines($basePath, [System.Text.Encoding]::UTF8)
$userLines = [System.IO.File]::ReadAllLines($userPath, [System.Text.Encoding]::UTF8)

if ($baseLines.Count -eq 0 -or $userLines.Count -eq 0) {
  throw "Input TSV is empty."
}

$header = Split-Row $baseLines[0]
$columnCount = $header.Count

$baseRows = @()
$baseByKey = @{}
foreach ($line in $baseLines | Select-Object -Skip 1) {
  if (-not $line.Trim()) { continue }
  $cells = Split-Row $line
  while ($cells.Count -lt $columnCount) { $cells += "" }
  $row = [string[]]$cells[0..($columnCount - 1)]
  $baseRows += ,$row
  $baseByKey[(Get-Key $row)] = $row
}

$merged = New-Object System.Collections.Generic.List[string]
$merged.Add((Join-Row ([string[]]$header)))
$seen = @{}
$preservedCount = 0
$addedCount = 0

foreach ($line in $userLines | Select-Object -Skip 1) {
  if (-not $line.Trim()) { continue }
  $cells = Split-Row $line
  while ($cells.Count -lt 4) { $cells += "" }
  $front = [string[]]$cells[0..3]
  $key = Get-Key $front

  if ($seen.ContainsKey($key)) { continue }
  $seen[$key] = $true

  if ($baseByKey.ContainsKey($key)) {
    $merged.Add((Join-Row ([string[]]$baseByKey[$key])))
    $preservedCount++
    continue
  }

  $best = Find-BestBaseRow $front $baseRows
  $tail = @("", "", "", "")
  if ($null -ne $best -and $best.Count -ge 8) {
    $tail = [string[]]$best[4..7]
  }
  $merged.Add((Join-Row ([string[]]($front + $tail))))
  $addedCount++
}

foreach ($row in $baseRows) {
  $key = Get-Key $row
  if (-not $seen.ContainsKey($key)) {
    $merged.Add((Join-Row ([string[]]$row)))
    $seen[$key] = $true
    $preservedCount++
  }
}

$encoding = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllLines($outputPath, $merged, $encoding)

[pscustomobject]@{
  Output = $outputPath
  Rows = $merged.Count
  PreservedRows = $preservedCount
  AddedRows = $addedCount
}
