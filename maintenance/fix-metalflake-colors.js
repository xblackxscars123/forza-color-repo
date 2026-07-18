const fs = require('fs')
const path = require('path')

const colorsPath = path.join(__dirname, '..', 'public', 'carColors.json')
const colors = JSON.parse(fs.readFileSync(colorsPath, 'utf8'))

function generateHighlightColor(baseColor) {
  const { h, s, b } = baseColor
  let highlightH = h
  let highlightS = s
  let highlightB = b

  if (s < 0.3) {
    highlightB = Math.min(0.95, b + 0.4 + Math.random() * 0.2)
    highlightS = Math.min(0.4, s + 0.1 + Math.random() * 0.1)
    highlightH = (h + (Math.random() * 0.04 - 0.02) + 1) % 1
  } else if (s < 0.6) {
    highlightB = Math.min(0.9, b + 0.25 + Math.random() * 0.15)
    highlightS = Math.min(0.9, s + 0.1 + Math.random() * 0.1)
    highlightH = (h + (Math.random() * 0.05 - 0.025) + 1) % 1
  } else {
    highlightB = Math.min(0.92, b + 0.2 + Math.random() * 0.15)
    highlightS = Math.min(1.0, s + 0.05)
    highlightH = (h + (Math.random() * 0.03 - 0.015) + 1) % 1
  }

  return {
    h: Math.round(highlightH * 10000) / 10000,
    s: Math.round(highlightS * 10000) / 10000,
    b: Math.round(highlightB * 10000) / 10000,
  }
}

let fixedCount = 0
const fixedColors = colors.map(color => {
  if (color.colorType !== 'Metal Flake') return color
  if (!color.color1 || !color.color2) return color

  const isIdentical =
    color.color1.h === color.color2.h &&
    color.color1.s === color.color2.s &&
    color.color1.b === color.color2.b

  if (isIdentical) {
    const newColor2 = generateHighlightColor(color.color1)
    fixedCount++
    return { ...color, color2: newColor2 }
  }

  return color
})

const outputPath = path.join(__dirname, '..', 'public', 'carColors_fixed.json')
fs.writeFileSync(outputPath, JSON.stringify(fixedColors, null, 2))

console.log('Fixed ' + fixedCount + ' Metal Flake colors')
console.log('Total colors: ' + fixedColors.length)
