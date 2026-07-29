const sharp = require('sharp');
const path = require('path');

async function generateOGImage() {
  const width = 1200;
  const height = 630;
  
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#0A0E17;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#1a2332;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#bg)"/>
      <text x="50%" y="45%" font-family="Arial, sans-serif" font-size="64" font-weight="bold" fill="#4ade80" text-anchor="middle" dominant-baseline="middle">
        Forza Paint Repo
      </text>
      <text x="50%" y="60%" font-family="Arial, sans-serif" font-size="32" fill="#94a3b8" text-anchor="middle" dominant-baseline="middle">
        OEM Car Paint &amp; HSB Database
      </text>
      <text x="50%" y="75%" font-family="Arial, sans-serif" font-size="24" fill="#64748b" text-anchor="middle" dominant-baseline="middle">
        10,000+ Exact Paint Codes for Forza Horizon 5 &amp; Motorsport
      </text>
    </svg>
  `;

  await sharp(Buffer.from(svg))
    .png()
    .toFile(path.join(__dirname, '..', 'public', 'og-image.png'));
    
  console.log('Generated og-image.png');
}

generateOGImage().catch(err => {
  console.error('Failed to generate og-image.png:', err);
  process.exit(1);
});
