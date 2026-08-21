const fs = require("fs");
const path = require("path");

const COLORS_JSON = path.join(process.cwd(), "colors.json");
const CAR_COLORS_JSON = path.join(process.cwd(), "public", "carColors.json");

const FROZEN_PALETTES = [
  { h: 0.00, s: 0.00, b: 0.95, name: "White" },
  { h: 0.00, s: 0.02, b: 0.93, name: "Diamond White" },
  { h: 0.00, s: 0.05, b: 0.90, name: "Arctic White" },
  { h: 0.57, s: 0.06, b: 0.45, name: "Space Grey" },
  { h: 0.57, s: 0.11, b: 0.39, name: "Grey Metallic" },
  { h: 0.61, s: 0.06, b: 0.94, name: "Silver" },
  { h: 0.57, s: 0.10, b: 0.66, name: "Cashmere Silver" },
  { h: 0.08, s: 0.10, b: 0.66, name: "Champagne Silver" },
  { h: 0.62, s: 0.10, b: 0.16, name: "Black" },
  { h: 0.00, s: 0.00, b: 0.11, name: "Deep Black" },
  { h: 0.62, s: 0.05, b: 0.55, name: "Dark Grey" },
  { h: 0.07, s: 0.22, b: 0.45, name: "Bronze" },
  { h: 0.09, s: 0.25, b: 0.35, name: "Bronze Metallic" },
  { h: 0.56, s: 0.38, b: 0.32, name: "Barcelona Blue" },
  { h: 0.57, s: 0.99, b: 0.50, name: "Portimao Blue" },
  { h: 0.63, s: 0.42, b: 0.65, name: "Marina Bay Blue" },
  { h: 0.66, s: 0.50, b: 0.78, name: "Tanzanite Blue" },
  { h: 0.53, s: 1.00, b: 0.35, name: "Tulum Blue" },
  { h: 0.51, s: 0.44, b: 0.71, name: "Tampa Bay Green" },
  { h: 0.22, s: 0.36, b: 0.57, name: "Deep Green" },
  { h: 0.04, s: 0.95, b: 0.70, name: "Dark Red" },
  { h: 0.90, s: 0.60, b: 0.60, name: "Purple" },
  { h: 0.08, s: 0.80, b: 0.50, name: "Orange" },
  { h: 0.56, s: 0.32, b: 0.36, name: "Frozen Blue" },
  { h: 0.57, s: 0.31, b: 0.73, name: "Diamond Silver" },
  { h: 0.58, s: 0.70, b: 0.94, name: "i Blue" },
  { h: 0.65, s: 0.78, b: 0.55, name: "Dark Blue II" },
  { h: 0.61, s: 0.13, b: 0.94, name: "Grey Metallic II" },
  { h: 0.25, s: 0.38, b: 0.54, name: "Tulum Green" },
  { h: 0.58, s: 0.44, b: 0.71, name: "Tulum Blue II" },
];

const TWO_TONE_TEMPLATES = [
  { h1: 0.00, s1: 0.00, b1: 0.95, h2: 0.00, s2: 0.02, b2: 1.00, type: "Two-Tone Matte", cat: "White" },
  { h1: 0.57, s1: 0.06, b1: 0.45, h2: 0.57, s2: 0.11, b2: 0.39, type: "Two-Tone Semigloss", cat: "Grey/Silver" },
  { h1: 0.62, s1: 0.10, b1: 0.16, h2: 0.54, s2: 0.05, b2: 0.32, type: "Two-Tone Matte", cat: "Black" },
  { h1: 0.56, s1: 0.38, b1: 0.32, h2: 0.58, s2: 0.26, b2: 0.64, type: "Two-Tone Matte", cat: "Blue" },
  { h1: 0.57, s1: 0.99, b1: 0.50, h2: 0.58, s2: 1.00, b2: 0.44, type: "Two-Tone Matte", cat: "Blue" },
  { h1: 0.63, s1: 0.38, b1: 0.32, h2: 0.63, s2: 0.42, b2: 0.27, type: "Two-Tone Matte", cat: "Blue" },
  { h1: 0.09, s1: 0.25, b1: 0.35, h2: 0.09, s2: 0.26, b2: 0.33, type: "Two-Tone Matte", cat: "Orange" },
  { h1: 0.57, s1: 0.06, b1: 0.45, h2: 0.57, s2: 0.07, b2: 0.39, type: "Two-Tone Matte", cat: "Grey/Silver" },
  { h1: 0.07, s1: 0.22, b1: 0.45, h2: 0.06, s2: 0.17, b2: 0.19, type: "Two-Tone Semigloss", cat: "Orange" },
  { h1: 0.22, s1: 0.36, b1: 0.57, h2: 0.38, s2: 0.41, b2: 0.35, type: "Two-Tone Semigloss", cat: "Green" },
  { h1: 0.04, s1: 0.95, b1: 0.70, h2: 0.00, s2: 0.90, b2: 0.61, type: "Two-Tone Semigloss", cat: "Red" },
  { h1: 0.61, s1: 0.06, b1: 0.94, h2: 0.61, s2: 0.11, b2: 0.86, type: "Two-Tone Semigloss", cat: "Grey/Silver" },
  { h1: 0.62, s1: 0.39, b1: 0.52, h2: 0.63, s2: 0.35, b2: 0.29, type: "Two-Tone Semigloss", cat: "Blue" },
  { h1: 0.53, s1: 1.00, b1: 0.35, h2: 0.51, s2: 1.00, b2: 0.54, type: "Two-Tone Semigloss", cat: "Blue" },
  { h1: 0.63, s1: 0.42, b1: 0.65, h2: 0.63, s2: 0.43, b2: 0.44, type: "Two-Tone Semigloss", cat: "Blue" },
  { h1: 0.66, s1: 0.50, b1: 0.78, h2: 0.63, s2: 0.37, b2: 0.63, type: "Two-Tone Semigloss", cat: "Blue" },
  { h1: 0.25, s1: 0.41, b1: 0.58, h2: 0.25, s2: 0.38, b2: 0.54, type: "Two-Tone Matte", cat: "Green" },
  { h1: 0.51, s1: 0.44, b1: 0.71, h2: 0.52, s2: 0.46, b2: 0.58, type: "Two-Tone Matte", cat: "Blue" },
  { h1: 0.57, s1: 0.17, b1: 0.35, h2: 0.69, s2: 0.15, b2: 0.16, type: "Two-Tone Semigloss", cat: "Grey/Silver" },
  { h1: 0.56, s1: 0.38, b1: 0.32, h2: 0.58, s2: 0.26, b2: 0.64, type: "Two-Tone Matte", cat: "Blue" },
  { h1: 0.59, s1: 0.11, b1: 0.68, h2: 0.56, s2: 0.11, b2: 0.49, type: "Two-Tone Semigloss", cat: "Grey/Silver" },
  { h1: 0.58, s1: 0.70, b1: 0.94, h2: 0.60, s2: 0.77, b2: 0.89, type: "Two-Tone Semigloss", cat: "Blue" },
  { h1: 0.65, s1: 0.78, b1: 0.55, h2: 0.64, s2: 0.65, b2: 0.82, type: "Two-Tone Semigloss", cat: "Blue" },
  { h1: 0.61, s1: 0.13, b1: 0.94, h2: 0.61, s2: 0.11, b2: 0.86, type: "Two-Tone Semigloss", cat: "Grey/Silver" },
  { h1: 0.08, s1: 0.10, b1: 0.66, h2: 0.06, s2: 0.09, b2: 0.36, type: "Two-Tone Semigloss", cat: "Grey/Silver" },
  { h1: 0.00, s1: 0.00, b1: 0.95, h2: 0.00, s2: 0.00, b2: 1.00, type: "Two-Tone Matte", cat: "White" },
  { h1: 0.90, s1: 0.60, b1: 0.60, h2: 0.90, s2: 0.65, b2: 0.55, type: "Two-Tone Matte", cat: "Purple" },
  { h1: 0.08, s1: 0.80, b1: 0.50, h2: 0.08, s2: 0.85, b2: 0.55, type: "Two-Tone Matte", cat: "Orange" },
  { h1: 0.58, s1: 0.44, b1: 0.71, h2: 0.60, s2: 0.48, b2: 0.65, type: "Two-Tone Matte", cat: "Blue" },
  { h1: 0.25, s1: 0.38, b1: 0.54, h2: 0.26, s2: 0.40, b2: 0.50, type: "Two-Tone Matte", cat: "Green" },
  { h1: 0.57, s1: 0.10, b1: 0.66, h2: 0.58, s2: 0.12, b2: 0.60, type: "Two-Tone Semigloss", cat: "Grey/Silver" },
  { h1: 0.62, s1: 0.05, b1: 0.55, h2: 0.63, s2: 0.07, b2: 0.50, type: "Two-Tone Semigloss", cat: "Grey/Silver" },
  { h1: 0.56, s1: 0.32, b1: 0.36, h2: 0.55, s2: 0.27, b2: 0.72, type: "Metal Flake", cat: "Blue" },
  { h1: 0.98, s1: 0.17, b1: 0.76, h2: 0.98, s2: 0.13, b2: 1.00, type: "Metal Flake", cat: "Pink/Magenta" },
  { h1: 0.57, s1: 0.31, b1: 0.73, h2: 0.60, s2: 0.17, b2: 0.88, type: "Metal Flake", cat: "Grey/Silver" },
];

const MAKES = [
  "BMW","Audi","Mercedes-Benz","Porsche","McLaren",
  "Ferrari","Lamborghini","Aston Martin","Lotus","Alfa Romeo",
];

const SHADES = [
  "Frozen","Frost","Glacier","Arctic","Polar","Icy","Crystal","Frozen Edition",
];

function hsbToHex(h, s, b) {
  const c = b * s;
  const x = c * (1 - Math.abs(((h * 6) % 2) - 1));
  const m = b - c;
  let r = 0, g = 0, bl = 0;
  if (h < 1 / 6) { r = c; g = x; bl = 0; }
  else if (h < 2 / 6) { r = x; g = c; bl = 0; }
  else if (h < 3 / 6) { r = 0; g = c; bl = x; }
  else if (h < 4 / 6) { r = 0; g = x; bl = c; }
  else if (h < 5 / 6) { r = x; g = 0; bl = c; }
  else { r = c; g = 0; bl = x; }
  const toHex = v => Math.round((v + m) * 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(bl)}`;
}

function jitter(val, amount = 0.02) {
  return Math.max(0, Math.min(1, val + (Math.random() - 0.5) * amount));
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

function loadColorsJson() {
  const raw = fs.readFileSync(COLORS_JSON, "utf8");
  const data = JSON.parse(raw);
  data.colors = data.colors || [];
  return data;
}

function saveColorsJson(data) {
  data.updated = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(COLORS_JSON, JSON.stringify(data, null, 2), "utf8");
}

function loadCarColorsJson() {
  if (!fs.existsSync(CAR_COLORS_JSON)) return [];
  const raw = fs.readFileSync(CAR_COLORS_JSON, "utf8");
  const data = JSON.parse(raw);
  return Array.isArray(data) ? data : data.colors || [];
}

function saveCarColorsJson(arr) {
  fs.writeFileSync(CAR_COLORS_JSON, JSON.stringify(arr, null, 2), "utf8");
}

function main() {
  const colorsData = loadColorsJson();
  const existingKeys = new Set(colorsData.colors.map(c => `${c.m}|${c.n}`));
  console.log(`Current colors.json entries: ${colorsData.colors.length}`);

  const allNew = [];
  const seen = new Set(existingKeys);

  for (const make of MAKES) {
    for (const template of TWO_TONE_TEMPLATES) {
      const h1 = jitter(template.h1, 0.015);
      const s1 = jitter(template.s1, 0.015);
      const b1 = jitter(template.b1, 0.015);
      const h2 = jitter(template.h2, 0.015);
      const s2 = jitter(template.s2, 0.015);
      const b2 = jitter(template.b2, 0.015);

      const shade = SHADES[Math.floor(Math.random() * SHADES.length)];
      const colorName = `${make} ${shade} ${template.cat}`;
      const key = `${make}|${colorName}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const c1 = [h1.toFixed(2) + " L", s1.toFixed(2) + " R", b1.toFixed(2) + " L"];
      const c2 = [h2.toFixed(2) + " R", s2.toFixed(2) + " L", b2.toFixed(2) + " R"];

      allNew.push({
        m: make,
        n: colorName,
        t: template.type,
        sh: "Vehicle",
        r1: hsbToHex(h1, s1, b1),
        r2: hsbToHex(h2, s2, b2),
        c1,
        c2,
        cat: guessCategory(h1),
      });

      if (allNew.length >= 80) break;
    }
    if (allNew.length >= 80) break;
  }

  console.log(`Generated frozen two-tone candidates: ${allNew.length}`);

  const finalNew = allNew.filter(c => {
    return !colorsData.colors.some(ec => ec.m === c.m && ec.n === c.n);
  });

  colorsData.colors.push(...finalNew);
  saveColorsJson(colorsData);
  console.log(`colors.json final count: ${colorsData.colors.length}`);
  console.log(`Added to colors.json: ${finalNew.length}`);

  const carColors = loadCarColorsJson();
  const carKeys = new Set(carColors.map(c => `${c.make}|${c.colorName}|${c.year || ""}`));
  const addedToCarColors = [];
  for (const c of finalNew) {
    const key = `${c.m}|${c.n}|`;
    if (!carKeys.has(key)) {
      carKeys.add(key);
      addedToCarColors.push({
        make: c.m,
        colorName: c.n,
        colorType: c.t,
        model: "",
        year: null,
        color1: { h: parseFloat(c.c1[0]), s: parseFloat(c.c1[1]), b: parseFloat(c.c1[2]) },
        color2: { h: parseFloat(c.c2[0]), s: parseFloat(c.c2[1]), b: parseFloat(c.c2[2]) },
      });
    }
  }
  carColors.push(...addedToCarColors);
  saveCarColorsJson(carColors);
  console.log(`carColors.json final count: ${carColors.length}`);
  console.log(`Added to carColors.json: ${addedToCarColors.length}`);
}

main();
