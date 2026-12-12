/**
 * Peerly Design Tokens & System Constants
 * Phase 2 Design System Baseline
 */

export const THEME_COLORS = {
  // Deep Background Surfaces
  black: '#000000',
  dark: '#0B0D10',
  surface: '#11151A',
  surfaceElevated: '#161C24',
  surfaceCard: '#0E1217',
  
  // Borders & Dividers
  borderSubtle: '#141920',
  borderDefault: '#1A1F26',
  borderStrong: '#262D38',
  borderHover: 'rgba(255, 255, 255, 0.14)',
  borderActive: 'rgba(37, 99, 255, 0.5)',

  // Typography & Text
  textPrimary: '#FFFFFF',
  textSecondary: '#A7ADB5',
  textMuted: '#8E97A4',
  textSubtle: '#6B7280',
  
  // Electric Blue Brand Accents
  brandBlue: '#2563FF',
  brandHover: '#3B82FF',
  brandGlow: 'rgba(37, 99, 255, 0.25)',
  brandSurface: 'rgba(37, 99, 255, 0.12)',
  brandBorder: 'rgba(37, 99, 255, 0.35)',

  // Semantic Status Colors
  success: '#10B981',
  successSurface: 'rgba(16, 185, 129, 0.12)',
  successBorder: 'rgba(16, 185, 129, 0.25)',
  
  warning: '#F59E0B',
  warningSurface: 'rgba(245, 158, 11, 0.12)',
  warningBorder: 'rgba(245, 158, 11, 0.25)',

  danger: '#EF4444',
  dangerSurface: 'rgba(239, 68, 68, 0.12)',
  dangerBorder: 'rgba(239, 68, 68, 0.25)',

  info: '#3B82FF',
  infoSurface: 'rgba(59, 130, 246, 0.12)',
  infoBorder: 'rgba(59, 130, 246, 0.25)',
} as const;

export const SPACING = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '24px',
  '2xl': '32px',
  '3xl': '48px',
  '4xl': '64px',
  '5xl': '80px',
  '6xl': '96px',
} as const;

export const RADIUS = {
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '20px',
  full: '9999px',
} as const;

export const TYPOGRAPHY = {
  fontDisplay: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontBrand: "'Playfair Display', 'Caveat', Georgia, Cambria, 'Times New Roman', serif",
  fontMono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
} as const;

export const INTRO_TIMING = {
  INITIAL_DARKNESS_MS: 0,
  FRAGMENTS_EMERGE_MS: 0,
  ANTICIPATION_GLOW_MS: 0,
  WORDMARK_DRAW_START_MS: 0,
  WORDMARK_DRAW_COMPLETE_MS: 750,
  SETTLED_HOLD_MS: 950,
  FADEOUT_START_MS: 1150,
  TOTAL_DURATION_MS: 1450,
} as const;
