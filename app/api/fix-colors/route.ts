import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { CarColor } from '@/types';

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'public/carColors.json');
    const backupPath = path.join(process.cwd(), 'public/carColors.json.bak2');
    
    const fileContents = fs.readFileSync(filePath, 'utf8');
    
    // Create backup before modifying
    fs.writeFileSync(backupPath, fileContents);

    const data = JSON.parse(fileContents) as CarColor[];

    const dualColorTypes = [
      'Metal Flake',
      'Two-Tone Matte',
      'Two-Tone Semigloss',
      'Two-Tone Polished',
      'Special'
    ];

    let fixedCount = 0;

    data.forEach((color: CarColor) => {
      if (color.colorType && dualColorTypes.includes(color.colorType)) {
        if (
          color.color1.h === color.color2.h &&
          color.color1.s === color.color2.s &&
          color.color1.b === color.color2.b
        ) {
          // Fix logic based on Forza HSB energy conservation rules:
          // The flake (color2) should generally be slightly less saturated and less bright than the base
          
          let newS = color.color2.s - 0.05;
          let newB = color.color2.b - 0.10;
          
          // Clamp values between 0.00 and 1.00
          newS = Math.max(0.00, Math.min(1.00, newS));
          newB = Math.max(0.00, Math.min(1.00, newB));

          // Round to 2 decimal places to keep it tidy and standard
          color.color2.s = parseFloat(newS.toFixed(2));
          color.color2.b = parseFloat(newB.toFixed(2));

          fixedCount++;
        }
      }
    });

    // Write the updated data back
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

    return NextResponse.json({
      success: true,
      colorsFixed: fixedCount,
      message: 'Backup created at forza-colors-backup.json'
    });
  } catch (error) {
    console.error('Fix error:', error);
    return NextResponse.json({ error: 'Failed to apply fix' }, { status: 500 });
  }
}
