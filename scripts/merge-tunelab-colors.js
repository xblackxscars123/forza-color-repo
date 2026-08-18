const fs = require('fs');
const path = require('path');

const downloadedPath = 'C:/Users/julia/Downloads/tunelab-main/colors.json';
const currentPath = path.join(__dirname, '..', 'public', 'carColors.json');

const downloaded = JSON.parse(fs.readFileSync(downloadedPath, 'utf8')).colors;
const current = JSON.parse(fs.readFileSync(currentPath, 'utf8'));

function parseSubTick(str) {
  if (!str || typeof str !== 'string') return null;
  const clean = str.trim().replace(/\s+/g, '');
  const match = clean.match(/^([0-9.]+)([LRlr])?$/);
  if (!match) return parseFloat(str);
  const val = parseFloat(match[1]);
  const tick = match[2] ? match[2].toUpperCase() : 'L';
  return tick === 'R' ? val + 0.005 : val;
}

function convertTunelabToCarColor(entry) {
  const c1 = entry.c1 || [];
  const c2 = entry.c2 || [];
  
  const color1 = {
    h: parseSubTick(c1[0]) || 0,
    s: parseSubTick(c1[1]) || 0,
    b: parseSubTick(c1[2]) || 0
  };
  
  let color2;
  if (c2.length === 3 && c2.some(v => v !== null && v !== undefined)) {
    color2 = {
      h: parseSubTick(c2[0]) || 0,
      s: parseSubTick(c2[1]) || 0,
      b: parseSubTick(c2[2]) || 0
    };
  } else {
    color2 = { ...color1 };
  }
  
  return {
    make: entry.m || '',
    colorName: entry.n || '',
    colorType: entry.t || 'Normal',
    model: '',
    year: null,
    color1,
    color2
  };
}

// Build existing keys
const existingKeys = new Set();
const existingByKey = new Map();
for (const c of current) {
  const key = (c.make || '').toLowerCase() + '|||' + (c.colorName || '').toLowerCase();
  existingKeys.add(key);
  existingByKey.set(key, c);
}

// Convert and deduplicate
let newEntries = [];
let duplicates = 0;
const closeMatches = [];

for (const entry of downloaded) {
  const converted = convertTunelabToCarColor(entry);
  const key = (converted.make || '').toLowerCase() + '|||' + (converted.colorName || '').toLowerCase();
  
  if (existingKeys.has(key)) {
    duplicates++;
  } else {
    // Check for close matches
    let foundClose = false;
    const makeKey = (converted.make || '').toLowerCase();
    for (const [existingKey, existing] of existingByKey) {
      if (existingKey.startsWith(makeKey + '|||')) {
        const existingName = existingKey.split('|||')[1];
        if (existingName.includes(converted.colorName.toLowerCase()) || 
            converted.colorName.toLowerCase().includes(existingName)) {
          closeMatches.push({ existing, converted });
          foundClose = true;
          break;
        }
      }
    }
    if (!foundClose) {
      newEntries.push(converted);
    }
  }
}

console.log('Downloaded colors:', downloaded.length);
console.log('Current colors:', current.length);
console.log('Exact duplicates:', duplicates);
console.log('Close matches:', closeMatches.length);
console.log('Truly new entries:', newEntries.length);

if (newEntries.length > 0) {
  const merged = [...current, ...newEntries];
  fs.writeFileSync(currentPath, JSON.stringify(merged, null, 2));
  console.log(`\nMerged ${newEntries.length} new colors into carColors.json`);
  console.log(`Total colors now: ${merged.length}`);
  
  console.log('\nSample new entries:');
  newEntries.slice(0, 10).forEach(c => {
    console.log(`  - ${c.make}: ${c.colorName} (${c.colorType})`);
  });
} else {
  console.log('\nNo new colors to merge');
}

if (closeMatches.length > 0) {
  console.log('\nClose matches (review manually):');
  closeMatches.slice(0, 10).forEach(({ existing, converted }) => {
    console.log(`  Existing: ${existing.make}: ${existing.colorName}`);
    console.log(`  New:      ${converted.make}: ${converted.colorName}`);
    console.log('');
  });
}