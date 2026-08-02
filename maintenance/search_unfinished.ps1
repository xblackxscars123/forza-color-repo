# Scan project source files (excluding node_modules/.next/.kilo) for unfinished-code markers
$root = Split-Path -Parent $PSScriptRoot
$dirs = @('app','components','lib','hooks','context','scripts','tests','data','types','migrations','netlify','python-services')
$patterns = @('TODO','FIXME','XXX','HACK','WIP','TEMP','@deprecated','not implemented','NotImplemented','coming soon','under construction','placeholder','throw new Error\("Not','return null; // stub','stub')

$files = Get-ChildItem -Path $dirs -Recurse -Include *.ts,*.tsx,*.js,*.jsx,*.mjs,*.cjs,*.py -ErrorAction SilentlyContinue |
  Where-Object { $_.FullName -notmatch 'node_modules|\.next|\.kilo|\.git|dist|build|\.vercel' }

Write-Output "=== Files scanned: $($files.Count) ==="
Write-Output ""

foreach ($f in $files) {
  $rel = $f.FullName.Substring($root.Length + 1)
  $matches = Select-String -Path $f.FullName -Pattern $patterns -CaseSensitive:$false -ErrorAction SilentlyContinue
  foreach ($m in $matches) {
    $line = $m.Line.Trim()
    if ($line.Length -gt 160) { $line = $line.Substring(0, 160) + '...' }
    Write-Output ("{0}:{1}: {2}" -f $rel, $m.LineNumber, $line)
  }
}
