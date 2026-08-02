# Find component files that are never imported anywhere in the codebase
$root = (Split-Path -Parent $PSScriptRoot)
$srcDirs = @('app','components','hooks','context','lib')
$allSourceFiles = Get-ChildItem -Path $srcDirs -Recurse -Include *.ts,*.tsx,*.js,*.jsx -ErrorAction SilentlyContinue |
  Where-Object { $_.FullName -notmatch 'node_modules|\.next|\.kilo|\.git' }

# Build a combined blob of all source to search imports against
$combined = ""
foreach ($f in $allSourceFiles) {
  $combined += (Get-Content $f.FullName -Raw -ErrorAction SilentlyContinue) + "`n"
}

$componentDirs = Get-ChildItem -Path (Join-Path $root 'app/components'),(Join-Path $root 'components') -Recurse -Directory -ErrorAction SilentlyContinue
$orphans = @()
foreach ($dir in $componentDirs) {
  $files = Get-ChildItem -Path $dir.FullName -File -Include *.ts,*.tsx,*.js,*.jsx -ErrorAction SilentlyContinue
  foreach ($file in $files) {
    if ($file.FullName -match 'node_modules') { continue }
    $base = $file.BaseName
    # Search for import of this basename anywhere
    if ($combined -notmatch [regex]::Escape($base)) {
      $rel = $file.FullName.Substring($root.Length + 1)
      $orphans += $rel
    }
  }
}

Write-Output "=== Potentially orphaned component files (basename never imported) ==="
$orphans | Sort-Object
