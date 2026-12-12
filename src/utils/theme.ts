import {
  AccentColorId,
  AppThemeMode,
  DocumentFontFamily,
  DocumentSettings,
  PageFormatMode,
  PageMarginMode,
  PageOrientation,
  PageWidthMode,
  SheetShadowMode,
} from '../types/partition';

export interface AccentDefinition {
  id: Exclude<AccentColorId, 'custom'>;
  nightHex: string;
  paperHex: string;
}

export const ACCENT_PRESETS: Record<Exclude<AccentColorId, 'custom'>, AccentDefinition> = {
  indigo: {
    id: 'indigo',
    nightHex: '#6C8EAD',
    paperHex: '#3B5B78',
  },
  sage: {
    id: 'sage',
    nightHex: '#689F8B',
    paperHex: '#3B6E5C',
  },
  amber: {
    id: 'amber',
    nightHex: '#C5925E',
    paperHex: '#946230',
  },
  plum: {
    id: 'plum',
    nightHex: '#9A7AA8',
    paperHex: '#6A4C78',
  },
  graphite: {
    id: 'graphite',
    nightHex: '#8C96A6',
    paperHex: '#4A5260',
  },
};

export const SHEET_BG_SWATCHES = [
  '#FFFDF9',
  '#F5F2EB',
  '#EEF4EF',
  '#F2F5F9',
  '#131822',
  '#181A20',
];

export const SHEET_TEXT_SWATCHES = [
  '#1F2430',
  '#2D3442',
  '#3A2E28',
  '#E8ECF4',
  '#D9E2EC',
];

export function isValidHex(hex: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(hex.trim());
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(108, 142, 173, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getDocumentAccentHex(
  settings: Pick<DocumentSettings, 'accentColor' | 'customAccentHex'>,
  mode: AppThemeMode
): string {
  if (settings.accentColor === 'custom' && settings.customAccentHex && isValidHex(settings.customAccentHex)) {
    return settings.customAccentHex;
  }
  const key = settings.accentColor === 'custom' ? 'indigo' : settings.accentColor;
  const def = ACCENT_PRESETS[key] ?? ACCENT_PRESETS.indigo;
  return mode === 'night' ? def.nightHex : def.paperHex;
}

export function getDocumentAccentTint(
  settings: Pick<DocumentSettings, 'accentColor' | 'customAccentHex'>,
  mode: AppThemeMode
): string {
  const hex = getDocumentAccentHex(settings, mode);
  return hexToRgba(hex, mode === 'night' ? 0.14 : 0.09);
}

export function getDocumentSheetBg(
  settings: Pick<DocumentSettings, 'customSheetBgHex'>,
  mode: AppThemeMode
): string {
  if (settings.customSheetBgHex && isValidHex(settings.customSheetBgHex)) {
    return settings.customSheetBgHex;
  }
  return mode === 'night' ? '#131822' : '#FFFDF9';
}

export function getDocumentSheetBackgroundCss(
  settings: Pick<DocumentSettings, 'customSheetBgHex' | 'customSheetBgEndHex'>,
  mode: AppThemeMode
): string {
  const start = getDocumentSheetBg(settings, mode);
  if (settings.customSheetBgEndHex && isValidHex(settings.customSheetBgEndHex)) {
    return `linear-gradient(155deg, ${start} 0%, ${settings.customSheetBgEndHex} 100%)`;
  }
  return start;
}

export function getDocumentSheetText(
  settings: Pick<DocumentSettings, 'customSheetTextHex'>,
  mode: AppThemeMode
): string {
  if (settings.customSheetTextHex && isValidHex(settings.customSheetTextHex)) {
    return settings.customSheetTextHex;
  }
  return mode === 'night' ? '#E8ECF4' : '#1F2430';
}

export function getDocumentHeadingColor(
  settings: Pick<DocumentSettings, 'customHeadingHex' | 'customSheetTextHex'>,
  mode: AppThemeMode
): string {
  if (settings.customHeadingHex && isValidHex(settings.customHeadingHex)) {
    return settings.customHeadingHex;
  }
  return getDocumentSheetText(settings, mode);
}

export function getDocumentCalloutBorderColor(
  settings: Pick<DocumentSettings, 'customCalloutBorderHex' | 'accentColor' | 'customAccentHex'>,
  mode: AppThemeMode,
  fallbackHairline: string
): string {
  if (settings.customCalloutBorderHex && isValidHex(settings.customCalloutBorderHex)) {
    return settings.customCalloutBorderHex;
  }
  return fallbackHairline || getDocumentAccentHex(settings, mode);
}

export function getDocumentDerivedTokens(bgHex: string, textHex: string) {
  return {
    textPrimary: textHex,
    textMuted: hexToRgba(textHex, 0.72),
    textSubtle: hexToRgba(textHex, 0.5),
    panelBg: hexToRgba(textHex, 0.045),
    hairline: hexToRgba(textHex, 0.12),
    sheetBg: bgHex,
  };
}

export const FONT_FAMILY_CSS: Record<DocumentFontFamily, string> = {
  sans: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
  serif: "'Source Serif 4', Georgia, serif",
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
  display: "'Outfit', 'Playfair Display', sans-serif",
  handwriting: "'Caveat', cursive",
};

export const PAGE_WIDTH_PX: Record<PageWidthMode, string> = {
  narrow: '640px',
  standard: '780px',
  wide: '960px',
};

export const PAGE_MARGIN_PX: Record<PageMarginMode, { x: string; y: string; numX: number; numY: number }> = {
  compact: { x: '32px', y: '32px', numX: 32, numY: 32 },
  normal: { x: '52px', y: '48px', numX: 52, numY: 48 },
  generous: { x: '76px', y: '68px', numX: 76, numY: 68 },
};

export function resolveSheetDimensions(settings: DocumentSettings): {
  maxWidth: string;
  minHeight?: string;
} {
  const format: PageFormatMode = settings.pageFormat ?? 'fluid';
  const orientation: PageOrientation = settings.pageOrientation ?? 'portrait';

  if (format === 'fluid') {
    const base = PAGE_WIDTH_PX[settings.pageWidth] ?? '780px';
    if (orientation === 'landscape') {
      const numeric = parseInt(base, 10) || 780;
      return { maxWidth: `${Math.round(numeric * 1.32)}px` };
    }
    return { maxWidth: base };
  }

  if (format === 'slide169') {
    return orientation === 'landscape'
      ? { maxWidth: '1040px', minHeight: '585px' }
      : { maxWidth: '620px', minHeight: '880px' };
  }

  const basePortrait: Record<'a4' | 'letter' | 'a5', { w: number; h: number }> = {
    a4: { w: 794, h: 1123 },
    letter: { w: 816, h: 1056 },
    a5: { w: 560, h: 794 },
  };

  const dims = basePortrait[format];
  return orientation === 'landscape'
    ? { maxWidth: `${dims.h}px`, minHeight: `${dims.w}px` }
    : { maxWidth: `${dims.w}px`, minHeight: `${dims.h}px` };
}

export function resolveSheetMargins(settings: DocumentSettings): {
  top: number;
  bottom: number;
  left: number;
  right: number;
} {
  const preset = PAGE_MARGIN_PX[settings.pageMargins] ?? PAGE_MARGIN_PX.normal;
  return {
    top: settings.marginTopPx ?? preset.numY,
    bottom: settings.marginBottomPx ?? preset.numY,
    left: settings.marginLeftPx ?? preset.numX,
    right: settings.marginRightPx ?? preset.numX,
  };
}

export function resolveSheetShadow(mode: SheetShadowMode | undefined): string {
  switch (mode ?? 'levitating') {
    case 'none':
      return 'none';
    case 'soft':
      return '0 12px 32px rgba(0, 0, 0, 0.25)';
    case 'dramatic':
      return '0 44px 110px rgba(0, 0, 0, 0.78), 0 0 80px rgba(143, 185, 150, 0.18), 0 0 0 1px rgba(255, 255, 255, 0.12)';
    case 'levitating':
    default:
      return 'var(--sheet-levitation)';
  }
}
