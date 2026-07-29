export interface FavoriteColor {
  colorId: string;
  colorName: string;
  make: string;
  model?: string;
  colorType?: string;
  color1: { h: number; s: number; b: number };
  color2?: { h: number; s: number; b: number };
  year?: number;
}

export interface PresetPalette {
  name: string;
  description?: string;
  tags?: string[];
  colors: FavoriteColor[];
}

export interface ExportPresetData {
  type: 'forza-color-presets';
  version: '1.0';
  exportedAt: string;
  palettes?: PresetPalette[];
  favorites?: FavoriteColor[];
}

/**
 * Initiates a browser download of a JSON file containing the exported presets
 */
export function exportPresetsToFile(
  data: { palettes?: PresetPalette[]; favorites?: FavoriteColor[] },
  fileName: string = 'forza-color-presets.json'
): void {
  if (typeof window === 'undefined') return;

  const exportData: ExportPresetData = {
    type: 'forza-color-presets',
    version: '1.0',
    exportedAt: new Date().toISOString(),
    palettes: data.palettes,
    favorites: data.favorites,
  };

  const jsonString = JSON.stringify(exportData, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

