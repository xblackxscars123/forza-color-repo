const fs = require('fs');

const path = 'app/components/forza-colors.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));

const dualColorTypes = [
  'Metal Flake',
  'Two-Tone Matte',
  'Two-Tone Semigloss',
  'Two-Tone Polished'
];

let issues = [];

data.forEach(color => {
  if (dualColorTypes.includes(color.colorType)) {
    // If it's a dual color type, color1 and color2 should generally NOT be identical
    // unless intentionally so (which defeats the purpose of metal flake in Forza).
    if (color.color1.h === color.color2.h &&
        color.color1.s === color.color2.s &&
        color.color1.b === color.color2.b) {
      issues.push({
        make: color.make,
        colorName: color.colorName,
        type: color.colorType,
        color1: color.color1,
        color2: color.color2,
        reason: 'Missing distinct flake/highlight color (both sets of HSB are identical)'
      });
    }
  }
});

fs.writeFileSync('validation_report.json', JSON.stringify(issues, null, 2));
console.log(`Found ${issues.length} potential issues in ${data.length} colors. Run 'cat validation_report.json' to see them.`);
