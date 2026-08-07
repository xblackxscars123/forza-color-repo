#!/usr/bin/env node
/**
 * Remove duplicate HSB values from carColors.json
 *
 * Strategy:
 * - Two colors are "HSB duplicates" if their color1 {h,s,b} triplet is identical
 *   at 0.005 grid precision (matching the Forza sub-tick system).
 * - When duplicates are found, the FIRST occurrence is kept and subsequent
 *   ones are removed.
 * - A backup of the original file is written to carColors.backup.json
 * - A detailed report of all removed entries is saved to hsb-duplicates-removed.json
 *
 * IMPORTANT: Many of these "duplicates" are legitimate - different manufacturers
 * can share the same OEM paint HSB (e.g. "Black" across many brands).
 * However, within the SAME make, identical HSB indicates a data error where
 * distinct paint codes were assigned the same default HSB value.
 *
 * Within-make deduplication is performed by default. Use --all to remove
 * ALL cross-make HSB duplicates.
 */

const fs = require('fs');
const path = require('path');

const CAR_COLORS_PATH = path.join(__dirname, '../public/carColors.json');
const BACKUP_PATH = path.join(__dirname, '../public/carColors.backup.json');
const REPORT_PATH = path.join(__dirname, '../hsb-duplicates-removed.json');

const GRID = 0.005;

function quantizeToGrid(val) {
  const step = Math.round(200 * Math.max(0, Math.min(1, val)));
  return step * GRID;
}

function getHsbKey(c) {
  const c1 = c.color1;
  if (!c1 || typeof c1.h !== 'number' || typeof c1.s !== 'number' || typeof c1.b !== 'number') {
    return null;
  }
  return quantizeToGrid(c1.h).toFixed(3) + '_' + quantizeToGrid(c1.s).toFixed(3) + '_' + quantizeToGrid(c1.b).toFixed(3);
}

function main() {
  const removeAll = process.argv.includes('--all');

  console.log('=== HSB Duplicate Removal ===\n');
  console.log('Mode: ' + (removeAll ? 'Remove ALL cross-make HSB duplicates' : 'Remove WITHIN-MAKE HSB duplicates only'));
  console.log('Use --all flag to also remove cross-make duplicates.\n');

  const colors = JSON.parse(fs.readFileSync(CAR_COLORS_PATH, 'utf8'));
  console.log('Loaded ' + colors.length.toLocaleString() + ' colors from carColors.json\n');

  // Create backup
  fs.writeFileSync(BACKUP_PATH, JSON.stringify(colors, null, 2));
  console.log('Backup saved to: ' + path.relative(process.cwd(), BACKUP_PATH) + '\n');

  const seen = new Map(); // key -> first index kept
  const uniqueColors = [];
  const removed = [];

  for (let i = 0; i < colors.length; i++) {
    const c = colors[i];
    const hsbKey = getHsbKey(c);
    const makeKey = (c.make || '').toLowerCase();

    let lookupKey;
    if (removeAll) {
      // Cross-make: key is just the HSB triplet
      lookupKey = 'hsb:' + (hsbKey || 'no_hsb:' + i);
    } else {
      // Within-make: key is make + HSB triplet
      lookupKey = makeKey + ':' + (hsbKey || 'no_hsb:' + i);
    }

    if (seen.has(lookupKey)) {
      // Duplicate found - record it
      const originalIdx = seen.get(lookupKey);
      removed.push({
        removedIdx: i,
        keptIdx: originalIdx,
        make: c.make || '',
        colorName: c.colorName || '',
        colorType: c.colorType || '',
        source: c.source || '',
        hsbKey: hsbKey,
        originalEntry: {
          make: colors[originalIdx].make || '',
          colorName: colors[originalIdx].colorName || '',
          colorType: colors[originalIdx].colorType || '',
          source: colors[originalIdx].source || '',
        }
      });
    } else {
      seen.set(lookupKey, i);
      uniqueColors.push(c);
    }
  }

  // Write cleaned file
  fs.writeFileSync(CAR_COLORS_PATH, JSON.stringify(uniqueColors, null, 2));
  console.log('Cleaned file saved to: ' + path.relative(process.cwd(), CAR_COLORS_PATH));
  console.log('Database now has ' + uniqueColors.length + ' colors (removed ' + removed.length + ')\n');

  // Save detailed report
  const report = {
    timestamp: new Date().toISOString(),
    sourceFile: CAR_COLORS_PATH,
    mode: removeAll ? 'cross-make' : 'within-make',
    originalCount: colors.length,
    finalCount: uniqueColors.length,
    removedCount: removed.length,
    removedEntries: removed
  };
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2));
  console.log('Detailed report saved to: ' + path.relative(process.cwd(), REPORT_PATH) + '\n');

  // Print summary of what was removed
  console.log('=== REMOVED ENTRIES SUMMARY ===\n');
  console.log('Total removed: ' + removed.length.toLocaleString());
  console.log('Original count: ' + colors.length.toLocaleString());
  console.log('Final count: ' + uniqueColors.length.toLocaleString());
  console.log('Reduction: ' + ((1 - uniqueColors.length / colors.length) * 100).toFixed(1) + '%\n');

  // Group removed by the kept entry
  const byKept = {};
  removed.forEach(r => {
    const key = r.keptIdx;
    if (!byKept[key]) byKept[key] = [];
    byKept[key].push(r);
  });

  // Show top 20 most-deduplicated colors
  const sortedGroups = Object.entries(byKept).sort((a, b) => b[1].length - a[1].length);
  console.log('Top 20 HSB values with most duplicates removed:');
  sortedGroups.slice(0, 20).forEach(([keptIdx, entries], i) => {
    const first = colors[parseInt(keptIdx)];
    console.log('  ' + (i + 1) + '. "' + first.make + ' - ' + first.colorName + '" (HSB: ' + (entries[0].hsbKey || 'N/A') + ') - removed ' + entries.length + ' duplicates');
    entries.slice(0, 3).forEach(e => {
      console.log('      - removed: "' + e.make + ' - ' + e.colorName + '" (' + e.colorType + ')');
    });
    if (entries.length > 3) console.log('      ... and ' + (entries.length - 3) + ' more');
  });

  // Show some sample removals
  console.log('\nSample removed entries (first 20):');
  removed.slice(0, 20).forEach((r, i) => {
    console.log('  ' + (i + 1) + '. [idx ' + r.removedIdx + '] "' + r.make + ' - ' + r.colorName + '" (' + r.colorType + ') - HSB: ' + (r.hsbKey || 'N/A') + '  ->  kept [idx ' + r.keptIdx + '] "' + r.originalEntry.make + ' - ' + r.originalEntry.colorName + '"');
  });

  if (removed.length > 20) console.log('  ... and ' + (removed.length - 20) + ' more');
}

main();
