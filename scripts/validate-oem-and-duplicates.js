#!/usr/bin/env node
/**
 * OEM Paint Validation & Duplicate HSB Detection Script
 *
 * 1. Validates that OEM paints have correctly calculated HSB values:
 *    - In-range (0-1)
 *    - Quantized to Forza sub-tick grid (multiples of 0.005)
 *    - Name-HSB semantic consistency (e.g. "black" -> low brightness)
 *    - color2 brightness follows the expected color1.b - 0.1 pattern
 *    - No all-zero (invalid) HSB
 *
 * 2. Lists ALL duplicate HSB values across the entire database.
 *    Two entries are duplicates if their color1 {h,s,b} triple is identical
 *    (compared at 0.005 grid precision to match the Forza sub-tick system).
 */

const fs = require('fs');
const path = require('path');

const CAR_COLORS_PATH = path.join(__dirname, '../public/carColors.json');
const REPORT_PATH = path.join(__dirname, '../oem-validation-report.json');

// Grid constants
const GRID = 0.005;
const GRID_STEPS = 200;

function quantizeToGrid(val) {
  const step = Math.round(GRID_STEPS * Math.max(0, Math.min(1, val)));
  return step * GRID;
}

function isOnGrid(val) {
  if (typeof val !== 'number' || isNaN(val)) return false;
  const step = Math.round(val / GRID);
  return Math.abs(step * GRID - val) < 1e-9;
}

function fmtHsb(hsb) {
  if (!hsb) return '-';
  return hsb.h.toFixed(3) + '_' + hsb.s.toFixed(3) + '_' + hsb.b.toFixed(3);
}

function toSubTick(val) {
  const clamped = Math.max(0, Math.min(1, val));
  const step = Math.round(200 * clamped);
  const uiVal = Math.floor(step / 2) / 100;
  const tick = step % 2 === 0 ? 'L' : 'R';
  return uiVal.toFixed(2) + tick;
}

function fmtSubTick(hsb) {
  if (!hsb) return '-';
  return 'H:' + toSubTick(hsb.h) + ' S:' + toSubTick(hsb.s) + ' B:' + toSubTick(hsb.b);
}

function nearHue(h, target, tolerance) {
  tolerance = tolerance || 0.12;
  var diff = Math.abs(h - target);
  return Math.min(diff, 1 - diff) <= tolerance;
}

var COLOR_NAME_CHECKS = [
  { kw: /black|nero|noir|schwarz|negro/i,           check: function(h,s,b) { return b > 0.25; },           label: 'should be dark (b <= 0.25)' },
  { kw: /white|bianco|blanc|blanco|weiss/i,          check: function(h,s,b) { return b < 0.80; },           label: 'should be bright (b >= 0.80)' },
  { kw: /silver|platinum|grigio|gray|grey|gris/i,   check: function(h,s,b) { return s > 0.15; },           label: 'should be low-saturation (s <= 0.15)' },
  { kw: /red|rosso|rot|rouge|rubino|cardinal/i,     check: function(h,s,b) { return !nearHue(h, 0); },      label: 'should be red hue (h ~ 0)' },
  { kw: /blue|blu|blau|azul/i,                      check: function(h,s,b) { return !nearHue(h, 0.6); },    label: 'should be blue hue (h ~ 0.6)' },
  { kw: /green|verde|grun|vert/i,                   check: function(h,s,b) { return !nearHue(h, 0.33); },   label: 'should be green hue (h ~ 0.33)' },
  { kw: /yellow|jaune|gelb|amarillo|gold/i,         check: function(h,s,b) { return !nearHue(h, 0.15); },   label: 'should be yellow/gold hue (h ~ 0.15)' },
  { kw: /orange|arancio|bernstein|ocre/i,           check: function(h,s,b) { return !nearHue(h, 0.08); },   label: 'should be orange hue (h ~ 0.08)' },
  { kw: /purple|violet|mauve|violett|porpora/i,      check: function(h,s,b) { return !nearHue(h, 0.75); },   label: 'should be purple hue (h ~ 0.75)' },
  { kw: /pink|rosa|rose/i,                          check: function(h,s,b) { return !nearHue(h, 0.85); },   label: 'should be pink/magenta hue (h ~ 0.85)' },
  { kw: /brown|marron|marrone|brun|bronze|copper/i, check: function(h,s,b) { return !nearHue(h, 0.08); },   label: 'should be brown/orange hue (h ~ 0.08)' },
];

function checkNameHsbConsistency(name, hsb) {
  var issues = [];
  var h = hsb.h, s = hsb.s, b = hsb.b;
  for (var i = 0; i < COLOR_NAME_CHECKS.length; i++) {
    var rule = COLOR_NAME_CHECKS[i];
    if (rule.kw.test(name) && rule.check(h, s, b)) {
      issues.push('Name contains "' + rule.kw.source + '" but HSB (' + h.toFixed(3) + ', ' + s.toFixed(3) + ', ' + b.toFixed(3) + ') contradicts: ' + rule.label);
    }
  }
  return issues;
}

function main() {
  console.log('=== OEM Paint Validation & Duplicate HSB Finder ===\n');

  var colors = JSON.parse(fs.readFileSync(CAR_COLORS_PATH, 'utf8'));
  console.log('Loaded ' + colors.length.toLocaleString() + ' total colors from carColors.json\n');

  // Identify OEM colors
  var oemVerified = colors.filter(function(c) { return c.source === 'OEM-Verified'; });
  var normalOem = colors.filter(function(c) {
    return c.colorType === 'Normal' && c.make && !['3M', 'Custom', '3M Wraps'].includes(c.make);
  });

  console.log('[OEM-Verified colors]: ' + oemVerified.length);
  console.log('[Normal OEM body colors (excl. 3M/Custom)]: ' + normalOem.length);

  // Dedupe the union by array index
  var oemSet = new Set();
  var oemColors = [];
  var union = oemVerified.concat(normalOem);
  for (var i = 0; i < union.length; i++) {
    var id = colors.indexOf(union[i]);
    if (!oemSet.has(id)) {
      oemSet.add(id);
      oemColors.push(union[i]);
    }
  }
  console.log('[Unique OEM colors in union]: ' + oemColors.length + '\n');

  // Part 1: Validate OEM paints
  var validation = {
    totalOemColors: oemColors.length,
    outOfRange: [],
    notOnGrid: [],
    nameHsbMismatches: [],
    allZeroHsb: [],
    color2PatternIssues: [],
    quantizationErrors: [],
    summary: {}
  };

  for (var i = 0; i < oemColors.length; i++) {
    var c = oemColors[i];
    var idx = colors.indexOf(c);
    var c1 = c.color1;
    var c2 = c.color2;
    var oh = c.original_hsb;
    var label = c.make + ' - ' + c.colorName;

    if (!c1 || typeof c1 !== 'object') {
      validation.outOfRange.push({ idx: idx, label: label, issue: 'Missing color1 object' });
      continue;
    }

    var h = c1.h, s = c1.s, b = c1.b;

    // 1a. Range check
    if (typeof h !== 'number' || typeof s !== 'number' || typeof b !== 'number' ||
        isNaN(h) || isNaN(s) || isNaN(b) ||
        h < 0 || h > 1 || s < 0 || s > 1 || b < 0 || b > 1) {
      validation.outOfRange.push({ idx: idx, label: label, hsb: { h: h, s: s, b: b } });
      continue;
    }

    // 1b. All-zero check
    if (h === 0 && s === 0 && b === 0) {
      validation.allZeroHsb.push({ idx: idx, label: label });
      continue;
    }

    // 1c. Grid quantization check (0.005 sub-tick)
    var hOnGrid = isOnGrid(h);
    var sOnGrid = isOnGrid(s);
    var bOnGrid = isOnGrid(b);
    if (!hOnGrid || !sOnGrid || !bOnGrid) {
      validation.notOnGrid.push({
        idx: idx,
        label: label,
        hsb: { h: h, s: s, b: b },
        notOnGrid: {
          h: !hOnGrid ? (h + ' (expected ~' + quantizeToGrid(h).toFixed(3) + ')') : null,
          s: !sOnGrid ? (s + ' (expected ~' + quantizeToGrid(s).toFixed(3) + ')') : null,
          b: !bOnGrid ? (b + ' (expected ~' + quantizeToGrid(b).toFixed(3) + ')') : null
        }
      });
    }

    // 1d. Name-HSB semantic consistency
    var mismatches = checkNameHsbConsistency(c.colorName, c1);
    if (mismatches.length > 0) {
      validation.nameHsbMismatches.push({ idx: idx, label: label, hsb: { h: h, s: s, b: b }, issues: mismatches });
    }

    // 1e. color2 brightness should be color1.b - 0.1 (AI generation pattern)
    if (c2 && typeof c2.b === 'number' && typeof b === 'number') {
      var expected = Math.max(0, b - 0.1);
      if (Math.abs(c2.b - expected) > 0.001) {
        validation.color2PatternIssues.push({
          idx: idx,
          label: label,
          color1B: b,
          color2B: c2.b,
          expectedB: expected
        });
      }
    }

    // 1f. Quantization check: if original_hsb exists, color1 must be grid-rounded
    if (oh && typeof oh.h === 'number') {
      if (Math.abs(quantizeToGrid(oh.h) - h) > 1e-9 ||
          Math.abs(quantizeToGrid(oh.s) - s) > 1e-9 ||
          Math.abs(quantizeToGrid(oh.b) - b) > 1e-9) {
        validation.quantizationErrors.push({
          idx: idx,
          label: label,
          original: { h: oh.h, s: oh.s, b: oh.b },
          color1: { h: h, s: s, b: b }
        });
      }
    }
  }

  // Summary
  validation.summary = {
    totalOemColors: oemColors.length,
    outOfRangeCount: validation.outOfRange.length,
    notOnGridCount: validation.notOnGrid.length,
    nameHsbMismatchCount: validation.nameHsbMismatches.length,
    allZeroHsbCount: validation.allZeroHsb.length,
    color2PatternIssueCount: validation.color2PatternIssues.length,
    quantizationErrorCount: validation.quantizationErrors.length
  };

  console.log('--- PART 1: OEM PAINT VALIDATION ---\n');
  console.log('[SUMMARY]');
  Object.keys(validation.summary).forEach(function(k) {
    console.log('  ' + k.padEnd(28) + ': ' + validation.summary[k]);
  });

  // Print details for each issue category
  var sections = [
    ['OUT OF RANGE', 'outOfRange'],
    ['NOT ON GRID (0.005)', 'notOnGrid'],
    ['NAME-HSB MISMATCHES', 'nameHsbMismatches'],
    ['ALL-ZERO HSB (INVALID)', 'allZeroHsb'],
    ['COLOR2 BRIGHTNESS PATTERN ISSUES', 'color2PatternIssues'],
    ['QUANTIZATION ERRORS (original_hsb -> color1)', 'quantizationErrors']
  ];

  for (var si = 0; si < sections.length; si++) {
    var section = sections[si][0];
    var key = sections[si][1];
    var arr = validation[key];
    console.log('\n--- ' + section + ' (' + arr.length + ') ---');
    arr.slice(0, 40).forEach(function(e) {
      if (section === 'ALL-ZERO HSB (INVALID)') {
        console.log('  [idx ' + e.idx + '] ' + e.label);
      } else if (section === 'NAME-HSB MISMATCHES') {
        console.log('  [idx ' + e.idx + '] ' + e.label + ' - hsb(' + fmtHsb(e.hsb) + ')');
        e.issues.forEach(function(i) { console.log('    - ' + i); });
      } else if (section === 'NOT ON GRID (0.005)') {
        console.log('  [idx ' + e.idx + '] ' + e.label + ' - h:' + (e.notOnGrid.h || 'OK') + ' s:' + (e.notOnGrid.s || 'OK') + ' b:' + (e.notOnGrid.b || 'OK'));
      } else if (section === 'OUT OF RANGE') {
        console.log('  [idx ' + e.idx + '] ' + e.label + ' - ' + (e.issue || JSON.stringify(e.hsb)));
      } else if (section === 'COLOR2 BRIGHTNESS PATTERN ISSUES') {
        console.log('  [idx ' + e.idx + '] ' + e.label + ' - color1.b=' + e.color1B + ', color2.b=' + e.color2B + ' (expected ' + e.expectedB.toFixed(3) + ')');
      } else if (section === 'QUANTIZATION ERRORS (original_hsb -> color1)') {
        console.log('  [idx ' + e.idx + '] ' + e.label);
        console.log('    original: ' + fmtHsb(e.original));
        console.log('    color1:   ' + fmtHsb(e.color1));
      }
    });
    if (arr.length > 40) console.log('  ... and ' + (arr.length - 40) + ' more');
  }

  // Part 2: Duplicate HSB values across entire database
  console.log('\n\n--- PART 2: DUPLICATE HSB VALUES (color1) ---\n');

  var hsbGroups = new Map();
  for (var i = 0; i < colors.length; i++) {
    var c = colors[i];
    var c1 = c.color1;
    if (!c1 || typeof c1.h !== 'number' || typeof c1.s !== 'number' || typeof c1.b !== 'number') continue;
    var qh = quantizeToGrid(c1.h).toFixed(3);
    var qs = quantizeToGrid(c1.s).toFixed(3);
    var qb = quantizeToGrid(c1.b).toFixed(3);
    var key = qh + '_' + qs + '_' + qb;
    if (!hsbGroups.has(key)) hsbGroups.set(key, []);
    hsbGroups.get(key).push(i);
  }

  var duplicateGroups = [];
  hsbGroups.forEach(function(indices, key) {
    if (indices.length > 1) {
      var entries = indices.map(function(i) {
        return { idx: i, make: colors[i].make || '', name: colors[i].colorName || '', type: colors[i].colorType || '' };
      });
      duplicateGroups.push({ key: key, count: indices.length, entries: entries.slice(0, 20) });
    }
  });

  duplicateGroups.sort(function(a, b) { return b.count - a.count; });

  console.log('Total unique HSB triplets: ' + hsbGroups.size);
  console.log('Duplicate HSB groups (same color1 h,s,b): ' + duplicateGroups.length);
  var totalDupEntries = 0;
  for (var i = 0; i < duplicateGroups.length; i++) totalDupEntries += duplicateGroups[i].count;
  console.log('Total entries involved in duplicates: ' + totalDupEntries + '\n');

  console.log('Top 50 most-shared HSB values:\n');
  duplicateGroups.slice(0, 50).forEach(function(g, i) {
    var parts = g.key.split('_');
    var fh = Number(parts[0]), fs = Number(parts[1]), fb = Number(parts[2]);
    console.log('  ' + (i + 1) + '. HSB(' + g.key + ')  [' + g.count + ' entries]  ->  ' + fmtSubTick({ h: fh, s: fs, b: fb }));
    g.entries.slice(0, 12).forEach(function(e) {
      console.log('      - [idx ' + e.idx + '] ' + e.make + ' - "' + e.name + '" (' + e.type + ')');
    });
    if (g.count > 12) console.log('      ... and ' + (g.count - 12) + ' more');
    console.log('');
  });

  // Full list of all duplicates
  console.log('\n--- FULL LIST OF ALL ' + duplicateGroups.length + ' DUPLICATE HSB GROUPS ---\n');
  duplicateGroups.forEach(function(g, i) {
    var parts = g.key.split('_');
    var fh = Number(parts[0]), fs = Number(parts[1]), fb = Number(parts[2]);
    var names = g.entries.map(function(e) { return '"' + e.make + ' - ' + e.name + '"'; }).join(' | ');
    console.log('  ' + (i + 1) + '. HSB(' + g.key + ')  [' + g.count + ' entries]  ->  ' + fmtSubTick({ h: fh, s: fs, b: fb }));
    console.log('     ' + (names.length > 300 ? names.substring(0, 300) + ' ...' : names));
  });

  // Save report
  var report = {
    timestamp: new Date().toISOString(),
    sourceFile: CAR_COLORS_PATH,
    totalColors: colors.length,
    oemValidation: validation,
    duplicates: {
      totalGroups: duplicateGroups.length,
      totalEntries: totalDupEntries,
      top50: duplicateGroups.slice(0, 50),
      all: duplicateGroups.map(function(g) {
        return {
          hsb: g.key,
          count: g.count,
          entries: g.entries.map(function(e) {
            return { idx: e.idx, make: e.make, name: e.name, type: e.type };
          })
        };
      })
    }
  };
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2));
  console.log('\nFull report saved to: ' + path.relative(process.cwd(), REPORT_PATH));
  console.log('Done.');
}

main();
