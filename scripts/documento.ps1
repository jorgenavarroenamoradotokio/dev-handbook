#Requires -Version 7.4
[CmdletBinding()]
param(
    [string]$BaseDir = (Join-Path $PSScriptRoot '../guide'),
    [string]$Readme = (Join-Path $PSScriptRoot '../README.md'),
    [ValidateSet('BADGES', 'TREE', 'INDEX')]
    [string[]]$Region = @('BADGES', 'TREE', 'INDEX'),
    [switch]$Check
)

$ErrorActionPreference = 'Stop'
$root = (Get-Item -LiteralPath $BaseDir).FullName
$readmePath = (Get-Item -LiteralPath $Readme).FullName
$encoding = New-Object System.Text.UTF8Encoding($false, $true)
$original = [IO.File]::ReadAllText($readmePath, $encoding)
$updated = $original
$newline = if ($original.Contains("`r`n")) { "`r`n" } else { "`n" }

$documents = [ordered]@{}
$paths = [string[]]@(Get-ChildItem -LiteralPath $root -File -Recurse -Filter '*.md' |
    ForEach-Object { $_.FullName.Substring($root.Length + 1).Replace('\', '/') })
[Array]::Sort($paths, [StringComparer]::Ordinal)
$ids = @{}
foreach ($relative in $paths) {
    $body = [IO.File]::ReadAllText((Join-Path $root $relative), $encoding)
    foreach ($match in [regex]::Matches($body, '\]\((?<target>[^\s()]+)\)')) {
        $target = $match.Groups['target'].Value
        if ($target -match '^(?:[a-z][a-z0-9+.-]*:|#|/)') { continue }
        $target = [uri]::UnescapeDataString(($target -split '[#?]', 2)[0])
        if (-not $target) { continue }
        $folder = Split-Path (Join-Path $root $relative)
        if (-not (Test-Path -LiteralPath (Join-Path $folder $target))) {
            throw "Missing relative link in ${relative}: $target"
        }
    }
    $front = [regex]::Match($body, '\A---\r?\n(?<fields>[\s\S]*?)\r?\n---\r?\n')
    if (-not $front.Success) { throw "Missing metadata: $relative" }
    $fields = @{}
    foreach ($line in ($front.Groups['fields'].Value -split '\r?\n')) {
        if ($line -notmatch '^(?<key>[a-z_]+): (?<value>.+)$') { throw "Invalid metadata: $relative" }
        $key = $Matches.key
        if ($fields.ContainsKey($key)) { throw "Repeated key ${key}: $relative" }
        $fields[$key] = ConvertFrom-Json -InputObject $Matches.value -NoEnumerate
    }
    foreach ($key in @('id','title','technology','category','type','content','technical_review','validation','freshness')) {
        if ($fields[$key] -isnot [string] -or -not $fields[$key].Trim()) { throw "Missing ${key}: $relative" }
    }
    if ($ids.ContainsKey($fields.id)) { throw "Repeated id: $($fields.id)" }
    $ids[$fields.id] = $true
    if ($fields.category -cne ($relative -split '/')[0] -or
        $fields.type -cnotin @('series','module','guide') -or
        $fields.content -cnotin @('planned','draft','in_progress','complete') -or
        $fields.technical_review -cnotin @('pending','reviewed','changes_required') -or
        $fields.validation -cnotin @('pending','partial','passed','failed','not_applicable') -or
        $fields.freshness -cnotin @('unknown','current','outdated','deprecated')) {
        throw "Invalid category, type or state: $relative"
    }
    if ($fields.versions -isnot [array] -or
        @($fields.versions | Where-Object { $_ -isnot [string] -or -not $_.Trim() }).Count) {
        throw "Invalid versions: $relative"
    }
    if ($fields.type -eq 'module') {
        if ($relative -cnotmatch '/Modulo-([0-9]{2})-[A-Za-z0-9+-]+\.md$' -or
            $fields.module -ne [int]$Matches[1] -or $fields.module -lt 1) {
            throw "Invalid module number or file name: $relative"
        }
    }
    $documents[$relative] = $fields
}
foreach ($group in ($paths | Where-Object { $documents[$_].type -eq 'module' } |
        Group-Object { $_.Substring(0, $_.LastIndexOf('/')) })) {
    $number = 0
    if (-not $documents.Contains("$($group.Name)/README.md")) { throw "Missing series index: $($group.Name)" }
    $seriesPath = "$($group.Name)/README.md"
    if ($documents[$seriesPath].type -ne 'series') { throw "Invalid series type: $seriesPath" }
    $seriesText = [IO.File]::ReadAllText((Join-Path $root $seriesPath), $encoding)
    foreach ($relative in $group.Group) {
        $filename = $relative.Substring($relative.LastIndexOf('/') + 1)
        if (-not $seriesText.Contains("]($filename)")) { throw "Unlinked module: $relative" }
        $number++
        if ($documents[$relative].module -ne $number) { throw "Nonconsecutive modules: $relative" }
    }
}

$modules = @($paths | Where-Object { $documents[$_].type -eq 'module' })
$guides = @($paths | Where-Object { $documents[$_].type -eq 'guide' })
$entries = @($paths | Where-Object { $documents[$_].type -ne 'module' })
$categories = @($paths | ForEach-Object { ($_ -split '/')[0] } | Sort-Object -Unique)
$badges = @(
    "![Tecnologias](https://img.shields.io/badge/Tecnologias-$($entries.Count)-blue)"
    "![Guias unicas](https://img.shields.io/badge/Guias_unicas-$($guides.Count)-blue)"
    "![Modulos](https://img.shields.io/badge/Modulos-$($modules.Count)-blue)"
    "![Categorias](https://img.shields.io/badge/Categorias-$($categories.Count)-blue)"
)
$tree = @('```text', 'guide/') + @($paths | ForEach-Object { "  $_" }) + '```'
$index = @('| Categoria | Tecnologia | Formato |', '| --- | --- | --- |')
$linkRoot = (Resolve-Path -LiteralPath $root -RelativeBasePath (Split-Path $readmePath) -Relative).Replace('\','/')
foreach ($relative in $entries) {
    $document = $documents[$relative]
    $url = ($relative.Split('/') | ForEach-Object { [uri]::EscapeDataString($_) }) -join '/'
    $index += "| $($document.category) | [$($document.title)]($linkRoot/$url) | $($document.type) |"
}
$blocks = @{ BADGES = $badges; TREE = $tree; INDEX = $index }
foreach ($name in $Region) {
    $start = "<!-- ${name}:START -->"
    $end = "<!-- ${name}:END -->"
    $pattern = "(?s)$start.*?$end"
    if ([regex]::Matches($updated, $start).Count -ne 1 -or
        [regex]::Matches($updated, $end).Count -ne 1 -or $updated -notmatch $pattern) {
        throw "Invalid README region: $name"
    }
    $replacement = (@($start) + $blocks[$name] + $end) -join $newline
    $updated = [regex]::Replace($updated, $pattern, { param($match) $replacement })
}
if ($updated -ceq $original) { return }
if ($Check) { throw 'README generated regions are out of date.' }
$temp = Join-Path (Split-Path $readmePath) ([IO.Path]::GetRandomFileName())
try {
    [IO.File]::WriteAllText($temp, $updated, $encoding)
    Move-Item -LiteralPath $temp -Destination $readmePath -Force
} finally {
    if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp }
}
