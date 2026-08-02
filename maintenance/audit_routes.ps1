# List all API route files and the HTTP methods they export
$root = (Split-Path -Parent $PSScriptRoot)
$routes = Get-ChildItem -Path (Join-Path $root 'app/api') -Recurse -Filter 'route.*' -ErrorAction SilentlyContinue
Write-Output "=== API Routes (app/api) ==="
foreach ($r in $routes) {
  $rel = $r.FullName.Substring($root.Length + 1)
  $content = Get-Content $r.FullName -Raw
  $methods = @()
  foreach ($m in 'GET','POST','PUT','PATCH','DELETE','OPTIONS','HEAD') {
    if ($content -match "export\s+(async\s+)?function\s+$m\b" -or $content -match "export\s+const\s+$m\s*=") {
      $methods += $m
    }
  }
  # Also catch exported handlers via dynamic config
  Write-Output ("{0} => {1}" -f $rel, ($methods -join ','))
}
