#!/usr/bin/env node
/**
 * Comprehensive audit for unfinished code in the Forza Color Repo.
 * Checks for:
 *  1. TODO/FIXME/XXX/HACK/WIP/placeholder markers
 *  2. Stubbed/unimplemented functions
 *  3. Broken imports (importing files that don't exist)
 *  4. Orphaned components (never imported)
 *  5. API routes missing handlers / returning 501
 *  6. Hardcoded placeholder URLs (href="#", localhost, example.com)
 *  7. Empty catch blocks
 *  8. "any" types (light check)
 *  9. console.log statements
 */
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const IGNORE = /node_modules|\.next|\.kilo|\.git|\.vercel|dist|build|coverage|public[\\/]assets/
const SRC_DIRS = [
  'app',
  'components',
  'hooks',
  'context',
  'lib',
  'data',
  'types',
  'scripts',
  'netlify',
  'python-services',
  'migrations',
]
const SRC_EXTS = /\.(ts|tsx|js|jsx|mjs|cjs|py)$/

function walk(dir, list = []) {
  if (!fs.existsSync(dir)) return list
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!IGNORE.test(full)) walk(full, list)
    } else if (SRC_EXTS.test(entry.name)) {
      list.push(full)
    }
  }
  return list
}

function read(f) {
  try {
    return fs.readFileSync(f, 'utf8')
  } catch {
    return ''
  }
}

const results = {
  markers: [],
  stubs: [],
  brokenImports: [],
  orphans: [],
  apiIssues: [],
  placeholderLinks: [],
  emptyCatch: [],
  consoleLogs: [],
}
const allFiles = []
for (const d of SRC_DIRS) walk(path.join(ROOT, d), allFiles)

// ---------- 1. TODO / FIXME markers ----------
const markerRegex =
  /\b(TODO|FIXME|XXX|HACK|WIP|TEMP|@deprecated|NotImplemented|not implemented|not-implemented|coming soon|under construction|tbd|unfinished|incomplete|stub)\b/i
for (const f of allFiles) {
  const rel = path.relative(ROOT, f)
  const lines = read(f).split('\n')
  lines.forEach((line, i) => {
    if (markerRegex.test(line)) {
      const trimmed = line.trim()
      // skip false positives from prose / common words
      if (
        /(placeholder=|placeholder-|temporary access|temperature|template|attempt)/i.test(trimmed)
      )
        return
      results.markers.push(`${rel}:${i + 1}: ${trimmed.slice(0, 150)}`)
    }
  })
}

// ---------- 2. Stubs / unimplemented ----------
const stubRegexes = [
  /throw new Error\(['"](not implemented|Not implemented)['"]\)/,
  /return Promise\.reject\(new Error\(['"]not implemented['"]\)\)/,
  /=>\s*\{\s*\}\s*$/, // empty arrow fn
  /function\s+\w+\s*\(\s*\)\s*\{\s*\}/,
  /TODO:\s*implement/i,
  /FIXME:\s*implement/i,
  /\bthrow\s+['"]NotImplemented['"]/,
]
for (const f of allFiles) {
  const rel = path.relative(ROOT, f)
  const content = read(f)
  const lines = content.split('\n')
  lines.forEach((line, i) => {
    for (const re of stubRegexes) {
      if (re.test(line)) {
        results.stubs.push(`${rel}:${i + 1}: ${line.trim().slice(0, 150)}`)
        break
      }
    }
  })
}

// ---------- 3. Broken imports ----------
const importRegex = /(?:import\s+.+?from\s+|require\s*\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g
for (const f of allFiles) {
  const rel = path.relative(ROOT, f)
  const content = read(f)
  let m
  while ((m = importRegex.exec(content)) !== null) {
    const spec = m[1]
    if (!spec.startsWith('.')) continue
    // Resolve relative to the importing file's directory
    let resolved
    try {
      resolved = require.resolve(path.resolve(path.dirname(f), spec))
    } catch {
      // try with extensions
      const base = path.resolve(path.dirname(f), spec)
      const candidates = [
        base,
        base + '.ts',
        base + '.tsx',
        base + '.js',
        base + '.jsx',
        base + '.mjs',
        path.join(base, 'index.ts'),
        path.join(base, 'index.tsx'),
        path.join(base, 'index.js'),
        path.join(base, 'index.jsx'),
      ]
      resolved = candidates.find(c => fs.existsSync(c))
    }
    if (!resolved) {
      results.brokenImports.push(`${rel}: ${spec}`)
    }
  }
}

// ---------- 4. Orphaned components ----------
const allContentBlob = allFiles.map(read).join('\n')
for (const f of allFiles) {
  if (!/(components|app)[\\/]/.test(f)) continue
  const rel = path.relative(ROOT, f)
  const base = path.basename(f).replace(/\.(tsx|ts|jsx|js)$/, '')
  // Skip barrel/index files & page/layout files
  if (base === 'index' || /\.(page|layout|loading|error|not-found|route)$/.test(base)) continue
  // Search for the basename being imported anywhere (import name or path)
  const re = new RegExp(
    `(import\\s+[^'"]*['"]?[^'"]*\\b${escapeRegExp(base)}\\b|['"]\\.{0,2}\\/[^'"]*\\b${escapeRegExp(base)}\\b['"])`
  )
  if (!re.test(allContentBlob)) {
    results.orphans.push(rel)
  }
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// ---------- 5. API route issues ----------
const apiDir = path.join(ROOT, 'app', 'api')
if (fs.existsSync(apiDir)) {
  const routes = walk(apiDir, []).filter(f => /route\.(ts|tsx|js|jsx)$/.test(f))
  for (const r of routes) {
    const rel = path.relative(ROOT, r)
    const content = read(r)
    const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'].filter(m =>
      new RegExp(`export\\s+(async\\s+)?function\\s+${m}\\b|export\\s+const\\s+${m}\\s*=`).test(
        content
      )
    )
    if (methods.length === 0) {
      results.apiIssues.push(`${rel}: route file with NO exported HTTP handlers`)
      continue
    }
    // check for 501 / not implemented responses
    if (/501|NotImplemented|not implemented/i.test(content)) {
      results.apiIssues.push(`${rel}: contains 501/not-implemented reference`)
    }
  }
}

// ---------- 6. Placeholder links ----------
const linkRegex =
  /href=["']#["']|href=["']#!["']|https?:\/\/(example\.com|your-domain\.com|localhost:?\d*)|api[_-]?key\s*[:=]\s*['"]YOUR_|['"]YOUR_[A-Z_]+['"]/i
for (const f of allFiles) {
  const rel = path.relative(ROOT, f)
  const lines = read(f).split('\n')
  lines.forEach((line, i) => {
    if (linkRegex.test(line)) {
      results.placeholderLinks.push(`${rel}:${i + 1}: ${line.trim().slice(0, 150)}`)
    }
  })
}

// ---------- 7. Empty catch blocks ----------
for (const f of allFiles) {
  const rel = path.relative(ROOT, f)
  const content = read(f)
  const lines = content.split('\n')
  for (let i = 0; i < lines.length; i++) {
    if (/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(lines[i])) {
      results.emptyCatch.push(`${rel}:${i + 1}: empty catch block`)
    }
  }
}

// ---------- 8. console.log ----------
for (const f of allFiles) {
  if (!/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(f)) continue
  const rel = path.relative(ROOT, f)
  const content = read(f)
  const lines = content.split('\n')
  lines.forEach((line, i) => {
    if (/\bconsole\.(log|debug)\s*\(/.test(line)) {
      results.consoleLogs.push(`${rel}:${i + 1}: ${line.trim().slice(0, 120)}`)
    }
  })
}

// ---------- Report ----------
function section(title, arr) {
  console.log(`\n=== ${title} (${arr.length}) ===`)
  if (arr.length === 0) {
    console.log('  (none found)')
    return
  }
  const uniq = [...new Set(arr)]
  uniq.slice(0, 120).forEach(x => console.log(`  ${x}`))
  if (uniq.length > 120) console.log(`  ... and ${uniq.length - 120} more`)
}

section('TODO/FIXME/unfinished markers', results.markers)
section('Stubbed/unimplemented code', results.stubs)
section('Broken imports', results.brokenImports)
section('Orphaned component files (basename never imported)', results.orphans)
section('API route issues', results.apiIssues)
section('Placeholder links / placeholder API keys', results.placeholderLinks)
section('Empty catch blocks', results.emptyCatch)
section('console.log/debug statements', results.consoleLogs)

const total = Object.values(results).reduce((acc, v) => acc + (Array.isArray(v) ? v.length : 0), 0)
console.log(`\n=== TOTALS ===`)
console.log(`  Files scanned: ${allFiles.length}`)
console.log(`  Total findings: ${total}`)
console.log(
  `  markers=${results.markers.length} stubs=${results.stubs.length} brokenImports=${results.brokenImports.length} orphans=${results.orphans.length} apiIssues=${results.apiIssues.length} placeholderLinks=${results.placeholderLinks.length} emptyCatch=${results.emptyCatch.length} consoleLogs=${results.consoleLogs.length}`
)
