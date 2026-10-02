import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { CarColor } from '@/types';

import { logger } from '@/lib/utils/logger';

const log = logger.child({ route: 'validate-colors' });

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'public/carColors.json');
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const data = JSON.parse(fileContents) as CarColor[];

    const dualColorTypes = [
      'Metal Flake',
      'Two-Tone Matte',
      'Two-Tone Semigloss',
      'Two-Tone Polished',
      'Special'
    ];

    const issues: Array<{ make: string; colorName: string; type: string; color1: unknown; color2: unknown; reason: string }> = [];

    data.forEach((color: CarColor) => {
      if (color.colorType && dualColorTypes.includes(color.colorType)) {
        // If color1 and color2 are exactly identical, it's missing its distinct flake
        if (
          color.color1.h === color.color2.h &&
          color.color1.s === color.color2.s &&
          color.color1.b === color.color2.b
        ) {
          issues.push({
            make: color.make || '',
            colorName: color.colorName || '',
            type: color.colorType,
            color1: color.color1,
            color2: color.color2,
            reason: 'Identical base and flake colors',
          });
        }
      }
    });

    return NextResponse.json({
      totalColorsScanned: data.length,
      totalIssuesFound: issues.length,
      issues: issues,
    });
  } catch (error) {
    log.error('Validation error:', error);
    return NextResponse.json({ error: 'Failed to run validation' }, { status: 500 });
  }
}
