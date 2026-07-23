param(
  [Parameter(Mandatory = $true)]
  [string]$InputXlsx,

  [Parameter(Mandatory = $true)]
  [string]$OutputTsv
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function ColumnIndex([string]$CellReference) {
  $letters = ([regex]::Match($CellReference, "^[A-Z]+")).Value
  $index = 0
  foreach ($char in $letters.ToCharArray()) {
    $index = ($index * 26) + ([int][char]$char - [int][char]'A' + 1)
  }
  return $index
}

function GetEntryText($Zip, [string]$EntryName) {
  $entry = $Zip.GetEntry($EntryName)
  if ($null -eq $entry) {
    $entry = $Zip.GetEntry(($EntryName -replace "/", "\"))
  }
  if ($null -eq $entry) {
    $entry = $Zip.GetEntry(($EntryName -replace "\\", "/"))
  }
  if ($null -eq $entry) { return $null }
  $stream = $entry.Open()
  try {
    $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::UTF8)
    try { return $reader.ReadToEnd() }
    finally { $reader.Dispose() }
  }
  finally {
    $stream.Dispose()
  }
}

function GetCellValue($Cell, [string[]]$SharedStrings) {
  $type = $Cell.GetAttribute("t")
  if ($type -eq "s") {
    $valueNode = $Cell.GetElementsByTagName("v").Item(0)
    if ($null -eq $valueNode) { return "" }
    $idx = [int]$valueNode.InnerText
    if ($idx -ge 0 -and $idx -lt $SharedStrings.Count) {
      return $SharedStrings[$idx]
    }
    return ""
  }
  if ($type -eq "inlineStr") {
    $inlineNode = $Cell.GetElementsByTagName("is").Item(0)
    if ($null -eq $inlineNode) { return "" }
    return $inlineNode.InnerText
  }
  $v = $Cell.GetElementsByTagName("v").Item(0)
  if ($null -ne $v) { return $v.InnerText }
  return ""
}

$inputPath = (Resolve-Path -LiteralPath $InputXlsx).Path
$outputDir = (Resolve-Path -LiteralPath (Split-Path -Parent $OutputTsv)).Path
$outputPath = Join-Path $outputDir (Split-Path -Leaf $OutputTsv)
$workspaceRoot = (Resolve-Path -LiteralPath ".").Path
if (-not $outputPath.StartsWith($workspaceRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
  throw "Output path must stay inside the workspace."
}

Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead($inputPath)
try {
  $sharedStrings = @()
  $sharedXmlText = GetEntryText $zip "xl/sharedStrings.xml"
  if ($sharedXmlText) {
    $sharedXml = New-Object System.Xml.XmlDocument
    $sharedXml.PreserveWhitespace = $true
    $sharedXml.LoadXml($sharedXmlText)
    foreach ($si in $sharedXml.GetElementsByTagName("si")) {
      $sharedStrings += $si.InnerText
    }
  }

  $sheetXmlText = GetEntryText $zip "xl/worksheets/sheet1.xml"
  if (-not $sheetXmlText) { throw "xl/worksheets/sheet1.xml not found." }
  $sheetXml = New-Object System.Xml.XmlDocument
  $sheetXml.PreserveWhitespace = $true
  $sheetXml.LoadXml($sheetXmlText)

  $rows = @()
  $maxColumn = 0
  foreach ($rowNode in $sheetXml.GetElementsByTagName("row")) {
    $row = @{}
    foreach ($cell in $rowNode.GetElementsByTagName("c")) {
      $ref = $cell.GetAttribute("r")
      if (-not $ref) { continue }
      $column = ColumnIndex $ref
      if ($column -gt $maxColumn) { $maxColumn = $column }
      $row[$column] = (GetCellValue $cell $sharedStrings)
    }
    $rows += ,$row
  }

  $lines = New-Object System.Collections.Generic.List[string]
  foreach ($row in $rows) {
    $values = for ($column = 1; $column -le $maxColumn; $column++) {
      if ($row.ContainsKey($column)) {
        ($row[$column] -replace "`r`n|`n|`r", " ").Trim()
      } else {
        ""
      }
    }
    $lines.Add(($values -join "`t"))
  }

  $encoding = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllLines($outputPath, $lines, $encoding)
}
finally {
  $zip.Dispose()
}

Write-Output $outputPath
