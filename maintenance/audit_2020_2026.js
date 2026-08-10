const fs = require('fs');
const colors = JSON.parse(fs.readFileSync('public/carColors.json', 'utf8'));

const models = new Set(colors.map(c => (c.model || '').toLowerCase()));
const colorNames = new Set(colors.map(c => (c.colorName || '').toLowerCase()));

console.log('='.repeat(80));
console.log('DEEP DIVE: 2020-2026 COLOR COVERAGE ANALYSIS');
console.log('='.repeat(80));
console.log(`Total entries: ${colors.length}`);

// Section 1: All 2020-2026 entries by make
console.log('\n' + '='.repeat(80));
console.log('[1] ALL 2020-2026 ENTRIES BY MAKE');
console.log('='.repeat(80));

const recent = colors.filter(c => {
  const y = parseInt(c.year);
  return y && y >= 2020 && y <= 2026;
});

const byMake = {};
for (const c of recent) {
  const m = c.make || 'UNKNOWN';
  if (!byMake[m]) byMake[m] = [];
  byMake[m].push(c);
}

for (const make of Object.keys(byMake).sort()) {
  console.log(`\n  ${make} (${byMake[make].length} colors):`);
  for (const e of byMake[make]) {
    console.log(`    [${e.year}] ${e.model || ''} - ${e.colorName} (${e.colorType || ''})`);
  }
}

// Section 2: Key 2020-2026 models presence check
console.log('\n' + '='.repeat(80));
console.log('[2] RECENT MODELS (2020-2026) - PRESENCE CHECK');
console.log('='.repeat(80));

// Just a focused set of high-profile 2020-2026 models
const recentModels = [
  'Cybertruck','Model 3','Model Y','Model S','Model X','Roadster',
  'R1T','R1S','R2','R3','Air','Gravity',
  'IONIQ 5','IONIQ 6','IONIQ 7','EV6','EV9','EV3','EV4','EV5',
  'GV60','GV70','GV80','F-150 Lightning','Mustang Mach-E','Bronco','Maverick',
  'Corvette C8','Silverado EV','Hummer EV','Lyriq','Celestiq','Escalade IQ',
  'Grand Cherokee','Wagoneer','Grand Wagoneer','Hornet',
  'GR86','GR Corolla','GR Yaris','bZ4X','Crown','Land Cruiser','Grand Highlander',
  'Prologue','Ariya','Z','400Z','400ZX','GT-R',
  'i4','i5','i7','iX','iX3','XM','M3','M4','M5','M8',
  'EQA','EQB','EQC','EQE','EQS','EQG','AMG C63','AMG GT','AMG SL','G-Class','G63',
  'e-tron GT','Q4 e-tron','Q6 e-tron','Q8 e-tron','RS3','RS6','RS7',
  'Taycan','Macan EV','911 Dakar','911 S/T','718 GT4 RS','Cayenne Turbo GT',
  'Revuelto','Huracan STO','Huracan EVO','Huracan Tecnica','Urus Performante','Countach LPI',
  'SF90','296 GTB','296 GTS','Purosangue','Roma','Portofino M','812 Competizione','Daytona SP3',
  '750S','765LT','Artura','Senna','Speedtail','Elva','P1','W1',
  'DB12','Vantage','DBX','Valhalla','Valkyrie','Valour','DBX707',
  'Continental GT','Bentayga','Batur','Bacalar','Ghost','Cullinan','Spectre',
  'Chiron','Divo','Bolide','Mistral','Tourbillon','Centodieci',
  'Jesko','Gemera','CC850','Utopia','Huayra','Zonda',
  'MC20','Grecale','GranTurismo','Granturismo','GranCabrio',
  'Emira','Eletre','Emeya','Evija','Defender 90','Defender 110','Defender 130',
  'Range Rover','F-Type','I-Pace','Type 00',
  'EX30','EX90','EM90','ES90','Polestar 1','Polestar 2','Polestar 3','Polestar 4','Polestar 5','Polestar 6',
  'Cooper SE','Aceman','500e','600e','Tonale','33 Stradale',
  'e-C3','C5 X','e-208','e-2008','e-3008','e-5008','408','9X8',
  'Austral','Rafale','Symbioz','Alpine A110','Alpine A290','Alpine A390','Arkana',
  'Corsa-e','Astra-e','Mokka-e','Grandland-e','Frontera',
  'Enyaq','Enyaq Coupe','Elroq','Cupra Born','Cupra Formentor','Cupra Tavascan',
  'ID.3','ID.4','ID.5','ID.7','ID.Buzz','ID. GTI','Golf R','Golf GTI','T-Roc',
  'WRX','BRZ','Solterra','Crosstrek','CX-30','CX-50','CX-60','CX-70','CX-90','MX-30',
  'RZ','LBX','TX','GX 550','LX 600','Integra','ZDX','MDX Type S',
  'QX55','QX60','QX80','Lyriq','CT4','CT5','CT5-V Blackwing',
  'Encore GX','Envista','Electra E5','Pacifica','Alaska','Ocean','Pear','Ronin',
  'VF 8','VF 9','VF 6','VF 7','ET5','ET7','ES6','ES7','ES8','EL6','EL7','EL8','ET9',
  'P7','P5','G6','G9','X9','Atto 3','Dolphin','Seal','Han','Tang','Seagull','Denza','Yangwang',
  '001','007','009','Z10','L6','L7','L8','L9','MEGA','M5','M7','M9',
  'SC20','SCV12','Essenza','F8','812','LaFerrari','F40','F50','Enzo',
  '918','Viper','Dart','Hellcat','Demon','TRX','Rapture','Maverick',
  'Alpha','Superwolf','Canoo','Bollinger','Aptera','Nikola','Lordstown','Mullen'
];

const found = new Set();
const missing = [];
for (const m of recentModels) {
  const ml = m.toLowerCase();
  const ok = [...models].some(x => x.includes(ml));
  if (ok) found.add(m); else missing.push(m);
}

console.log(`\n  Models found in database: ${found.size}`);
console.log(`  Models NOT found: ${missing.length}`);
console.log('\n  Missing models:');
for (const m of missing.sort()) console.log(`    - ${m}`);

// Section 3: Key 2020-2026 OEM colors presence check
console.log('\n' + '='.repeat(80));
console.log('[3] RECENT OEM COLORS (2020-2026) - PRESENCE CHECK');
console.log('='.repeat(80));

const recentColors = [
  // Tesla / Rivian / Lucid
  'Pearl White Multi-Coat','Solid Black','Midnight Silver Metallic','Deep Blue Metallic','Red Multi-Coat','Ultra Red','Quicksilver','Stealth Grey','Glacier Blue','Abyss Blue',
  'Cyber White','Cyber Grey','Cyber Black','Cyber Red','Cyber Silver','Cyber Blue','Cyber Green','Cyber Orange','Cyber Yellow',
  'Launch Green','El Cap Granite','Glacier White','Limestone','Compass Yellow','Red Canyon','Forest Green','Midnight','Ocean Coast','Black Mountain',
  // Hyundai/Kia/Genesis
  'Atlas White','Cyber Gray','Digital Teal','Gravity Gold Matte','Lucida Blue','Mystic Olive Green','Phantom Black','Shooting Star Gray Matte','Abyss Black Pearl','Aurora Black Pearl',
  'Serenity White Pearl','Transcendent Pearl','Ultimate Red','Nocturne Gray','Curated Silver','Digital Green Pearl',
  'Aurora Black Pearl','Deep Forest Green','Glacier White Pearl','Gravity Blue','Interstellar Gray','Matte Gray','Ocean Blue','Runway Red','Steel Gray','Yacht Blue',
  'Snow White Pearl','Panthera Metal','Vik Black','Uyuni White','Savile Silver','Hallasan Green','Cavendish Red','Makalu Gray','Matterhorn White',
  // Ford/Chevy/GM
  'Cyber Orange','Area 51','Cactus Gray','Eruption Green','Grabber Blue','Grabber Lime','Hot Pepper Red','Kodiak Brown','Vapor Blue','Volcanic Orange','Antimatter Blue',
  'Riptide Blue','Radiant Red','Summit White','Arctic Blue','Carbon Flash','Crystal Red','Fathom Blue','Hyper Blue','Torch Red','Vivid Orange',
  // Dodge/Jeep
  'B5 Blue','Hellraisin','High Octane','F8 Green','Go Mango','Plum Crazy','Sinamon','TorRed','Frostbite',
  'Anvil','Bikini','Firecracker Red','Gator','High Velocity','Hyper Green','Mojito','Nacho','Punk\'n','Sarge Green','Snazzberry','Sting-Gray','Tuscadero',
  // Toyota/Honda/Nissan
  'Blueprint','Cement','Cypress','Lunar Rock','Magnetic Gray','Moon Dust','Ruby Flare','Supersonic Red','Tidal Blue','Wind Chill Pearl',
  'Aegean Blue','Crystal Black','Energy Green','Morphic Blue','Nordic Forest','Obsidian Blue','Rallye Red','Sonic Gray','Still Night',
  'Avalanche','Baja Storm','Boulder Gray','Caspian Blue','Cayenne Red','Everest White','Kajiki Blue','Katsura','Monarch Orange','Super Black',
  // BMW/Mercedes/Audi
  'Brooklyn Grey','Dravit Grey','Frozen Portimao','Isle of Man Green','Skyscraper Grey','Thundernight','Toronto Red','Velvet Blue','Verde Mantis','Voodoo Blue',
  'Alpine Grey','Cavansite Blue','Diamond White','Digital White','Graphite Grey','Kalahari Gold','Magnetite Black','Mountain Grey','Nautilus Blue','Patagonia Red','Starling Blue','Tectonic Grey',
  'Ara Blue','Arkona White','Chronos Grey','Daytona Grey','District Green','Firmament Blue','Floret Silver','Goodwood Green','Gotland Green','Kemora Grey','Manhattan Grey','Mythos Black','Navarra Blue','Nardo Grey','Orbit Grey','Pebble Grey','Plasma Blue','Samoa Orange','Tango Red','Vesuvius Grey',
  // Porsche
  'Arctic Grey','Aventurine Green','Carrara White','Chalk','Crayon','Dolomite Silver','Gentian Blue','GT Silver','Ice Grey','Lava Orange','Mamba Green','Miami Blue','Python Green','Racing Yellow','Ruby Star','Shark Blue','Slate Grey','Speed Yellow'
];

const foundColors = new Set();
const missingColors = [];
for (const c of recentColors) {
  const cl = c.toLowerCase();
  const ok = [...colorNames].some(x => x.includes(cl));
  if (ok) foundColors.add(c); else missingColors.push(c);
}

console.log(`\n  Colors found in database: ${foundColors.size}`);
console.log(`  Colors NOT found: ${missingColors.length}`);
console.log('\n  Missing colors:');
for (const c of missingColors.sort()) console.log(`    - ${c}`);