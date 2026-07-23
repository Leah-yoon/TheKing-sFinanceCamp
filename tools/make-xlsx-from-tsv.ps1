param(
  [Parameter(Mandatory = $true)]
  [string]$InputTsv,

  [Parameter(Mandatory = $true)]
  [string]$OutputXlsx,

  [string]$SheetName = "Request Map"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function XmlEscape([string]$Value) {
  if ($null -eq $Value) { return "" }
  return [System.Security.SecurityElement]::Escape($Value)
}

function ColumnName([int]$Index) {
  $name = ""
  while ($Index -gt 0) {
    $mod = ($Index - 1) % 26
    $name = [char](65 + $mod) + $name
    $Index = [math]::Floor(($Index - $mod) / 26)
  }
  return $name
}

function WriteUtf8NoBom([string]$Path, [string]$Content) {
  $encoding = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllText($Path, $Content, $encoding)
}

$inputPath = (Resolve-Path -LiteralPath $InputTsv).Path
$outputDir = (Resolve-Path -LiteralPath (Split-Path -Parent $OutputXlsx)).Path
$outputName = Split-Path -Leaf $OutputXlsx
$outputPath = Join-Path $outputDir $outputName
$workspaceRoot = (Resolve-Path -LiteralPath ".").Path

if (-not $outputPath.StartsWith($workspaceRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
  throw "Output path must stay inside the workspace."
}

$lines = [System.IO.File]::ReadAllLines($inputPath, [System.Text.Encoding]::UTF8)
$rows = @()
foreach ($line in $lines) {
  $rows += ,($line -split "`t", -1)
}

if ($rows.Count -eq 0) {
  throw "No rows found."
}

$columnCount = ($rows | ForEach-Object { $_.Count } | Measure-Object -Maximum).Maximum
$rowCount = $rows.Count
$lastColumn = ColumnName $columnCount
$dimension = "A1:$lastColumn$rowCount"

$widths = New-Object int[] $columnCount
for ($c = 0; $c -lt $columnCount; $c++) {
  $max = 8
  foreach ($row in $rows) {
    if ($c -lt $row.Count) {
      $len = [System.Globalization.StringInfo]::ParseCombiningCharacters($row[$c]).Count
      if ($len -gt $max) { $max = $len }
    }
  }
  $widths[$c] = [math]::Min([math]::Max($max + 2, 10), 48)
}
$widths[0] = 16
$widths[1] = 28
$widths[2] = 26
$widths[3] = 32
$widths[4] = 42
$widths[5] = 38
$widths[6] = 42
$widths[7] = 16

$tempRoot = Join-Path $env:TEMP ("codex_xlsx_" + [Guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Force -Path $tempRoot | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $tempRoot "_rels") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $tempRoot "docProps") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $tempRoot "xl") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $tempRoot "xl\_rels") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $tempRoot "xl\worksheets") | Out-Null

try {
  $contentTypes = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>
"@
  WriteUtf8NoBom (Join-Path $tempRoot "[Content_Types].xml") $contentTypes

  $rootRels = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>
"@
  WriteUtf8NoBom (Join-Path $tempRoot "_rels\.rels") $rootRels

  $safeSheetName = (XmlEscape $SheetName)
  $workbook = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="$safeSheetName" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>
"@
  WriteUtf8NoBom (Join-Path $tempRoot "xl\workbook.xml") $workbook

  $workbookRels = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>
"@
  WriteUtf8NoBom (Join-Path $tempRoot "xl\_rels\workbook.xml.rels") $workbookRels

  $styles = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="10"/><name val="맑은 고딕"/></font>
    <font><b/><sz val="10"/><name val="맑은 고딕"/><color rgb="FFFFFFFF"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF2F5D50"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border><left style="thin"><color rgb="FFD0D7DE"/></left><right style="thin"><color rgb="FFD0D7DE"/></right><top style="thin"><color rgb="FFD0D7DE"/></top><bottom style="thin"><color rgb="FFD0D7DE"/></bottom><diagonal/></border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="3">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
  </cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
  <dxfs count="0"/>
  <tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/>
</styleSheet>
"@
  WriteUtf8NoBom (Join-Path $tempRoot "xl\styles.xml") $styles

  $colsXml = ""
  for ($c = 1; $c -le $columnCount; $c++) {
    $width = $widths[$c - 1]
    $colsXml += "<col min=""$c"" max=""$c"" width=""$width"" customWidth=""1""/>"
  }

  $sheetRows = ""
  for ($r = 1; $r -le $rowCount; $r++) {
    $row = $rows[$r - 1]
    $height = if ($r -eq 1) { 24 } else { 46 }
    $style = if ($r -eq 1) { 1 } else { 2 }
    $sheetRows += "<row r=""$r"" ht=""$height"" customHeight=""1"">"
    for ($c = 1; $c -le $columnCount; $c++) {
      $value = if (($c - 1) -lt $row.Count) { $row[$c - 1] } else { "" }
      $ref = (ColumnName $c) + $r
      $sheetRows += "<c r=""$ref"" s=""$style"" t=""inlineStr""><is><t>" + (XmlEscape $value) + "</t></is></c>"
    }
    $sheetRows += "</row>"
  }

  $sheet = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <dimension ref="$dimension"/>
  <sheetViews>
    <sheetView workbookViewId="0">
      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
      <selection pane="bottomLeft" activeCell="A2" sqref="A2"/>
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="18"/>
  <cols>$colsXml</cols>
  <sheetData>$sheetRows</sheetData>
  <autoFilter ref="$dimension"/>
</worksheet>
"@
  WriteUtf8NoBom (Join-Path $tempRoot "xl\worksheets\sheet1.xml") $sheet

  $now = [DateTime]::UtcNow.ToString("s") + "Z"
  $core = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>Request to Code Map</dc:title>
  <dc:creator>Codex</dc:creator>
  <cp:lastModifiedBy>Codex</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">$now</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">$now</dcterms:modified>
</cp:coreProperties>
"@
  WriteUtf8NoBom (Join-Path $tempRoot "docProps\core.xml") $core

  $app = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>Codex</Application>
</Properties>
"@
  WriteUtf8NoBom (Join-Path $tempRoot "docProps\app.xml") $app

  if (Test-Path -LiteralPath $outputPath) {
    Remove-Item -LiteralPath $outputPath -Force
  }
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [System.IO.Compression.ZipFile]::CreateFromDirectory($tempRoot, $outputPath)
}
finally {
  if (Test-Path -LiteralPath $tempRoot) {
    $resolvedTemp = (Resolve-Path -LiteralPath $tempRoot).Path
    if ($resolvedTemp.StartsWith($env:TEMP, [System.StringComparison]::OrdinalIgnoreCase)) {
      Remove-Item -LiteralPath $resolvedTemp -Recurse -Force
    }
  }
}

Write-Output $outputPath
