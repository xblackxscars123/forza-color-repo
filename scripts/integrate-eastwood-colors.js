const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const COLOR_CONVERTER = path.join(__dirname, '../.agents/skills/forza-horizon-5-color-math/scripts/color-converter.js');

function hexToForzaHSB(hex) {
  const output = execSync(`node "${COLOR_CONVERTER}" to-forza "${hex}"`, { encoding: 'utf8' });
  const match = output.match(/H: ([0-9.]+)([LR])\s+S: ([0-9.]+)([LR])\s+B: ([0-9.]+)([LR])/);
  if (!match) throw new Error(`Failed to parse converter output for ${hex}: ${output}`);
  return {
    h: parseFloat(match[1]),
    s: parseFloat(match[3]),
    b: parseFloat(match[5])
  };
}

function createColorEntry(make, model, year, colorName, colorType, hex, comment) {
  const output = execSync(`node "${COLOR_CONVERTER}" to-forza "${hex}"`, { encoding: 'utf8' });
  const match = output.match(/H: ([0-9.]+)([LR])\s+S: ([0-9.]+)([LR])\s+B: ([0-9.]+)([LR])/);
  if (!match) throw new Error(`Failed to parse converter output for ${hex}: ${output}`);
  
  const h = parseFloat(match[1]);
  const s = parseFloat(match[3]);
  const b = parseFloat(match[5]);
  
  const fmt = (valUI, tick) => `${valUI.toFixed(2)} ${tick}`;
  
  let color1, color2;
  let r1 = hex, r2 = null;
  
  if (colorType === 'Metal Flake' || colorType === 'Metallic') {
    const n1h = Math.round(200 * h);
    const n1s = Math.round(200 * s);
    const n1b = Math.round(200 * Math.max(0, b - 0.15));
    const n2h = Math.round(200 * h);
    const n2s = Math.round(200 * Math.min(1, s + 0.1));
    const n2b = Math.round(200 * Math.min(1, b + 0.1));
    
    color1 = [
      fmt(Math.floor(n1h/2)/100, n1h%2===0?'L':'R'),
      fmt(Math.floor(n1s/2)/100, n1s%2===0?'L':'R'),
      fmt(Math.floor(n1b/2)/100, n1b%2===0?'L':'R')
    ];
    color2 = [
      fmt(Math.floor(n2h/2)/100, n2h%2===0?'L':'R'),
      fmt(Math.floor(n2s/2)/100, n2s%2===0?'L':'R'),
      fmt(Math.floor(n2b/2)/100, n2b%2===0?'L':'R')
    ];
    r2 = hex;
  } else if (colorType === 'Pearlescent') {
    const n1h = Math.round(200 * h);
    const n1s = Math.round(200 * s);
    const n1b = Math.round(200 * Math.max(0, b - 0.2));
    const n2h = Math.round(200 * h);
    const n2s = Math.round(200 * Math.min(1, s + 0.15));
    const n2b = Math.round(200 * Math.min(1, b + 0.15));
    
    color1 = [
      fmt(Math.floor(n1h/2)/100, n1h%2===0?'L':'R'),
      fmt(Math.floor(n1s/2)/100, n1s%2===0?'L':'R'),
      fmt(Math.floor(n1b/2)/100, n1b%2===0?'L':'R')
    ];
    color2 = [
      fmt(Math.floor(n2h/2)/100, n2h%2===0?'L':'R'),
      fmt(Math.floor(n2s/2)/100, n2s%2===0?'L':'R'),
      fmt(Math.floor(n2b/2)/100, n2b%2===0?'L':'R')
    ];
    r2 = hex;
  } else {
    const n1h = Math.round(200 * h);
    const n1s = Math.round(200 * s);
    const n1b = Math.round(200 * b);
    const n2h = Math.round(200 * h);
    const n2s = Math.round(200 * s);
    const n2b = Math.round(200 * Math.min(1, b + 0.05));
    
    color1 = [
      fmt(Math.floor(n1h/2)/100, n1h%2===0?'L':'R'),
      fmt(Math.floor(n1s/2)/100, n1s%2===0?'L':'R'),
      fmt(Math.floor(n1b/2)/100, n1b%2===0?'L':'R')
    ];
    color2 = [
      fmt(Math.floor(n2h/2)/100, n2h%2===0?'L':'R'),
      fmt(Math.floor(n2s/2)/100, n2s%2===0?'L':'R'),
      fmt(Math.floor(n2b/2)/100, n2b%2===0?'L':'R')
    ];
  }

  return {
    make,
    model: model || '',
    year: year || null,
    colorName,
    colorType,
    color1,
    color2,
    comment: comment || '',
    r1,
    r2,
    cat: guessCategory(h)
  };
}

function guessCategory(h) {
  if (h < 0.05 || h >= 0.95) return "Red";
  if (h < 0.1) return "Orange";
  if (h < 0.18) return "Yellow";
  if (h < 0.28) return "Yellow";
  if (h < 0.38) return "Green";
  if (h < 0.50) return "Teal/Cyan";
  if (h < 0.62) return "Blue";
  if (h < 0.75) return "Purple";
  if (h < 0.88) return "Pink/Magenta";
  return "Red";
}

const eastwoodColors = [
  // ========== CHEVROLET ==========
  createColorEntry('Chevrolet', 'Camaro', 2019, 'Chevrolet Shock (WA628D/GKO)', 'Metal Flake', '#CCFF00', 'Eastwood OEM Select; PPG 949288; GM Fisher WA628D; 2019-2021 Camaro/Bolt/Sonic'),
  createColorEntry('Chevrolet', 'Camaro', 2020, 'Chevrolet Shock (WA628D/GKO)', 'Metal Flake', '#CCFF00', 'Eastwood OEM Select; PPG 949288; GM Fisher WA628D; 2019-2021 Camaro/Bolt/Sonic'),
  createColorEntry('Chevrolet', 'Camaro', 2021, 'Chevrolet Shock (WA628D/GKO)', 'Metal Flake', '#CCFF00', 'Eastwood OEM Select; PPG 949288; GM Fisher WA628D; 2019-2021 Camaro/Bolt/Sonic'),
  createColorEntry('Chevrolet', 'Bolt', 2019, 'Chevrolet Shock (WA628D/GKO)', 'Metal Flake', '#CCFF00', 'Eastwood OEM Select; PPG 949288; GM Fisher WA628D; 2019-2021 Camaro/Bolt/Sonic'),
  createColorEntry('Chevrolet', 'Sonic', 2019, 'Chevrolet Shock (WA628D/GKO)', 'Metal Flake', '#CCFF00', 'Eastwood OEM Select; PPG 949288; GM Fisher WA628D; 2019-2021 Camaro/Bolt/Sonic'),
  createColorEntry('Chevrolet', 'Corvette', 2006, 'Chevrolet Velocity Yellow (45-300N)', 'Normal', '#FFCC00', 'Eastwood OEM Select; GM Fisher 45-300N; 2006+ Corvette'),
  createColorEntry('Chevrolet', 'Corvette', 2020, 'Chevrolet Velocity Yellow (45-300N)', 'Normal', '#FFCC00', 'Eastwood OEM Select; GM Fisher 45-300N; 2006+ Corvette'),
  createColorEntry('Chevrolet', 'Impala', 1965, 'Chevrolet Silvermist Metallic (17-331D)', 'Metal Flake', '#A0A0A0', 'Eastwood OEM Select; GM Fisher 17-331D; Impala'),
  createColorEntry('Chevrolet', 'Camaro', 1971, 'Chevrolet Mulsanne Blue Metallic (WA4069)', 'Metal Flake', '#2E4A8A', 'Eastwood OEM Select; PPG 2213; GM Fisher WA4069; 1970-1999 GM vehicles'),
  createColorEntry('Chevrolet', 'Camaro', 1999, 'Chevrolet Hugger Orange (99-523F)', 'Normal', '#FF6600', 'Eastwood OEM Select; PPG 5504; GM Fisher WA523F; 1999-2000 Camaro/Firebird'),
  createColorEntry('Chevrolet', 'Camaro', 2000, 'Chevrolet Hugger Orange (99-523F)', 'Normal', '#FF6600', 'Eastwood OEM Select; PPG 5504; GM Fisher WA523F; 1999-2000 Camaro/Firebird'),
  createColorEntry('Chevrolet', null, null, 'Chevrolet Summit White (GAZ/WA8624)', 'Normal', '#F5F5F5', 'Eastwood OEM Select; PPG 6260; GM Fisher WA8624; 1984-2027 GM vehicles'),
  createColorEntry('Chevrolet', 'Camaro', 1967, 'Chevrolet Red (67-167F)', 'Normal', '#CC0000', 'Eastwood OEM Select; 1967 Camaro Red'),
  createColorEntry('Chevrolet', 'Camaro', 1969, 'Chevrolet Hugger Orange (69-675F)', 'Normal', '#FF6600', 'Eastwood OEM Select; 1969 Camaro Hugger Orange'),
  createColorEntry('Chevrolet', 'Camaro', 1970, 'Chevrolet Firemist Gold (70-719G)', 'Metal Flake', '#D4AF37', 'Eastwood OEM Select; 1970 Camaro Firemist Gold'),
  createColorEntry('Chevrolet', 'Camaro', 1982, 'Chevrolet Silver (82-221G)', 'Metal Flake', '#C0C0C0', 'Eastwood OEM Select; 1982 Camaro Silver'),
  createColorEntry('Chevrolet', 'Camaro', 1992, 'Chevrolet Bright Red (92-1860)', 'Normal', '#CC0000', 'Eastwood OEM Select; 1992 Camaro Bright Red'),
  createColorEntry('Chevrolet', 'Camaro', 2012, 'Chevrolet Rally Yellow', 'Normal', '#FFDD00', 'Eastwood OEM Select; 2012 Camaro Rally Yellow'),
  
  // ========== FORD ==========
  createColorEntry('Ford', 'Mustang', 2018, 'Ford Lead Foot Grey (JX-7394)', 'Normal', '#768291', 'Eastwood OEM Select; PPG 946303; Ford M7394; 2018-2021 F150/Mustang'),
  createColorEntry('Ford', 'Mustang', 2019, 'Ford Lead Foot Grey (JX-7394)', 'Normal', '#768291', 'Eastwood OEM Select; PPG 946303; Ford M7394; 2018-2021 F150/Mustang'),
  createColorEntry('Ford', 'Mustang', 2020, 'Ford Lead Foot Grey (JX-7394)', 'Normal', '#768291', 'Eastwood OEM Select; PPG 946303; Ford M7394; 2018-2021 F150/Mustang'),
  createColorEntry('Ford', 'Mustang', 2021, 'Ford Lead Foot Grey (JX-7394)', 'Normal', '#768291', 'Eastwood OEM Select; PPG 946303; Ford M7394; 2018-2021 F150/Mustang'),
  createColorEntry('Ford', 'F150', 2018, 'Ford Lead Foot Grey (JX-7394)', 'Normal', '#768291', 'Eastwood OEM Select; PPG 946303; Ford M7394; 2018-2021 F150/Mustang'),
  createColorEntry('Ford', 'F150', 2019, 'Ford Lead Foot Grey (JX-7394)', 'Normal', '#768291', 'Eastwood OEM Select; PPG 946303; Ford M7394; 2018-2021 F150/Mustang'),
  createColorEntry('Ford', 'F150', 2020, 'Ford Lead Foot Grey (JX-7394)', 'Normal', '#768291', 'Eastwood OEM Select; PPG 946303; Ford M7394; 2018-2021 F150/Mustang'),
  createColorEntry('Ford', 'F150', 2021, 'Ford Lead Foot Grey (JX-7394)', 'Normal', '#768291', 'Eastwood OEM Select; PPG 946303; Ford M7394; 2018-2021 F150/Mustang'),
  createColorEntry('Ford', 'Mustang', 1969, 'Ford Grabber Blue (CI-7210)', 'Metal Flake', '#449DED', 'Eastwood OEM Select; PPG 2230; Ford M0470; 1969-1971 Mustang'),
  createColorEntry('Ford', 'Mustang', 1970, 'Ford Grabber Blue (CI-7210)', 'Metal Flake', '#449DED', 'Eastwood OEM Select; PPG 2230; Ford M0470; 1969-1971 Mustang'),
  createColorEntry('Ford', 'Mustang', 1971, 'Ford Grabber Blue (CI-7210)', 'Metal Flake', '#449DED', 'Eastwood OEM Select; PPG 2230; Ford M0470; 1969-1971 Mustang'),
  createColorEntry('Ford', 'Mustang', 2010, 'Ford Grabber Blue (CI-7210)', 'Metal Flake', '#4099E9', 'Eastwood OEM Select; PPG 922601; Ford M7210; 2010+ Mustang'),
  createColorEntry('Ford', 'Mustang', 2015, 'Ford Wimbledon White (N4-7341)', 'Normal', '#FEFEE7', 'Eastwood OEM Select; PPG 937979; Ford M7341; 2015+ Mustang'),
  createColorEntry('Ford', 'Mustang', 2020, 'Ford Wimbledon White (N4-7341)', 'Normal', '#FEFEE7', 'Eastwood OEM Select; PPG 937979; Ford M7341; 2015+ Mustang'),
  createColorEntry('Ford', 'Bronco', 2025, 'Ford Wimbledon White (N4-7341)', 'Normal', '#FEFEE7', 'Eastwood OEM Select; PPG 937979; Ford M7341; 2015+ Bronco'),
  
  // ========== DODGE ==========
  createColorEntry('Dodge', 'Challenger', 2018, 'Dodge Plum Crazy Purple (FHG)', 'Metal Flake', '#5C2D91', 'Eastwood OEM Select; PPG 740305; Chrysler DT3358; 2018+ Challenger/Charger'),
  createColorEntry('Dodge', 'Challenger', 2019, 'Dodge Plum Crazy Purple (FHG)', 'Metal Flake', '#5C2D91', 'Eastwood OEM Select; PPG 740305; Chrysler DT3358; 2018+ Challenger/Charger'),
  createColorEntry('Dodge', 'Challenger', 2020, 'Dodge Plum Crazy Purple (FHG)', 'Metal Flake', '#5C2D91', 'Eastwood OEM Select; PPG 740305; Chrysler DT3358; 2018+ Challenger/Charger'),
  createColorEntry('Dodge', 'Challenger', 2023, 'Dodge Plum Crazy Purple (FHG)', 'Metal Flake', '#5C2D91', 'Eastwood OEM Select; PPG 740305; Chrysler DT3358; 2018+ Challenger/Charger'),
  createColorEntry('Dodge', 'Charger', 2018, 'Dodge Plum Crazy Purple (FHG)', 'Metal Flake', '#5C2D91', 'Eastwood OEM Select; PPG 740305; Chrysler DT3358; 2018+ Challenger/Charger'),
  createColorEntry('Dodge', 'Charger', 2019, 'Dodge Plum Crazy Purple (FHG)', 'Metal Flake', '#5C2D91', 'Eastwood OEM Select; PPG 740305; Chrysler DT3358; 2018+ Challenger/Charger'),
  createColorEntry('Dodge', 'Charger', 2023, 'Dodge Plum Crazy Purple (FHG)', 'Metal Flake', '#5C2D91', 'Eastwood OEM Select; PPG 740305; Chrysler DT3358; 2018+ Challenger/Charger'),
  createColorEntry('Dodge', 'Challenger', 1970, 'Dodge Plum Crazy Purple (C7)', 'Metal Flake', '#6A2D8F', 'Eastwood OEM Select; PPG 2210; Chrysler DT3358; 1970-1971 Challenger'),
  createColorEntry('Dodge', 'Challenger', 1971, 'Dodge Plum Crazy Purple (C7)', 'Metal Flake', '#6A2D8F', 'Eastwood OEM Select; PPG 2210; Chrysler DT3358; 1970-1971 Challenger'),
  createColorEntry('Dodge', null, null, 'Dodge Green Go (MGM)', 'Normal', '#4CAF50', 'Eastwood OEM Select; Chrysler MGM; Dodge/Jaguar'),
  
  // ========== HOLDEN / PONTIAC ==========
  createColorEntry('Holden', 'Commodore', 2004, 'Holden Cosmo Purple Metallic (970L/72U)', 'Metal Flake', '#6A2D8F', 'Eastwood OEM Select; PPG 903679; GM Fisher WA970L; 2004-2005 Commodore/GTO'),
  createColorEntry('Holden', 'Commodore', 2005, 'Holden Cosmo Purple Metallic (970L/72U)', 'Metal Flake', '#6A2D8F', 'Eastwood OEM Select; PPG 903679; GM Fisher WA970L; 2004-2005 Commodore/GTO'),
  createColorEntry('Pontiac', 'GTO', 2004, 'Pontiac GTO Cosmo Purple Metallic (72U/WA970L)', 'Metal Flake', '#6A2D8F', 'Eastwood OEM Select; PPG 903679; GM Fisher WA970L; 2004-2006 GTO'),
  createColorEntry('Pontiac', 'GTO', 2005, 'Pontiac GTO Cosmo Purple Metallic (72U/WA970L)', 'Metal Flake', '#6A2D8F', 'Eastwood OEM Select; PPG 903679; GM Fisher WA970L; 2004-2006 GTO'),
  createColorEntry('Pontiac', 'GTO', 2006, 'Pontiac GTO Cosmo Purple Metallic (72U/WA970L)', 'Metal Flake', '#6A2D8F', 'Eastwood OEM Select; PPG 903679; GM Fisher WA970L; 2004-2006 GTO'),
  
  // ========== TOYOTA / LEXUS ==========
  createColorEntry('Toyota', null, null, 'Toyota Pink Sapphire Metallic (3T4)', 'Metal Flake', '#AA4A8A', 'Eastwood OEM Select; Toyota 3T4; Pink Sapphire'),
  createColorEntry('Lexus', null, null, 'Lexus Light Green (6J4)', 'Normal', '#90EE90', 'Eastwood OEM Select; Lexus/Toyota 6J4; Light Green'),
  
  // ========== LAMBORGHINI ==========
  createColorEntry('Lamborghini', 'Aventador', 2009, 'Lamborghini Aventador Colors', 'Normal', '#CC0000', 'Eastwood OEM Select; 2009+ Aventador'),
];

const filePath = path.join(__dirname, '../public/carColors.json');
let colors = JSON.parse(fs.readFileSync(filePath, 'utf8'));

// Remove any previously added Eastwood entries to avoid duplicates on re-run
colors = colors.filter(c => !(c.comment && c.comment.includes('Eastwood OEM Select')));

const existingNames = new Set(colors.map(c => `${c.make}|||${c.colorName}`.toLowerCase()));
let addedCount = 0;

for (const ec of eastwoodColors) {
  const key = `${ec.make}|||${ec.colorName}`.toLowerCase();
  if (!existingNames.has(key)) {
    colors.push(ec);
    existingNames.add(key);
    addedCount++;
  }
}

colors.sort((a, b) => {
  if (a.make < b.make) return -1;
  if (a.make > b.make) return 1;
  if ((a.colorName || '') < (b.colorName || '')) return -1;
  if ((a.colorName || '') > (b.colorName || '')) return 1;
  return 0;
});

fs.writeFileSync(filePath, JSON.stringify(colors, null, 2));
console.log(`Added ${addedCount} new Eastwood OEM colors to carColors.json.`);
console.log(`Total colors in database: ${colors.length}`);

// Also add to colors.json
const colorsJsonPath = path.join(__dirname, '../colors.json');
const colorsData = JSON.parse(fs.readFileSync(colorsJsonPath, 'utf8'));
const existingColorKeys = new Set(colorsData.colors.map(c => `${c.m}|${c.n}`.toLowerCase()));
let colorsJsonAdded = 0;

for (const ec of eastwoodColors) {
  const key = `${ec.make}|${ec.colorName}`.toLowerCase();
  if (!existingColorKeys.has(key)) {
    colorsData.colors.push({
      m: ec.make,
      n: ec.colorName,
      t: ec.colorType,
      sh: "Vehicle",
      r1: ec.r1,
      r2: ec.r2,
      c1: ec.color1,
      c2: ec.color2,
      cat: ec.cat
    });
    existingColorKeys.add(key);
    colorsJsonAdded++;
  }
}

colorsData.updated = new Date().toISOString().slice(0, 10);
fs.writeFileSync(colorsJsonPath, JSON.stringify(colorsData, null, 2));
console.log(`Added ${colorsJsonAdded} new Eastwood OEM colors to colors.json.`);
console.log(`Total colors in colors.json: ${colorsData.colors.length}`);
