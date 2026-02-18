/**
 * Qur'an Reflections App — Color Palette
 * Islamic-inspired, spiritually calming tones
 */

export const Colors = {
  // Primary — Deep Teal (trust, depth, spirituality)
  primary: '#0D7377',
  primaryLight: '#14A3A8',
  primaryDark: '#095456',
  primaryFaded: 'rgba(13, 115, 119, 0.12)',

  // Accent — Warm Gold (Islamic art, illumination)
  accent: '#C5A355',
  accentLight: '#D4BC7D',
  accentDark: '#A68A3E',
  accentFaded: 'rgba(197, 163, 85, 0.15)',

  // Background
  background: '#FAFAF7',
  backgroundDark: '#121619',
  surface: '#FFFFFF',
  surfaceDark: '#1C2127',
  cardBackground: '#FFFFFF',
  cardBackgroundDark: '#232A31',

  // Text
  textPrimary: '#1A1D21',
  textSecondary: '#5A6068',
  textMuted: '#8B939D',
  textPrimaryDark: '#F0F0EC',
  textSecondaryDark: '#A0A8B2',
  textMutedDark: '#6D7580',

  // Arabic text — slightly warmer tone for readability
  arabicText: '#1C1C14',
  arabicTextDark: '#EDE8D8',

  // Semantic
  success: '#2D8F5E',
  error: '#C73E3A',
  warning: '#D4903A',
  info: '#3A7BD5',

  // Status/Tags
  tagPatience: '#5B7FA5',
  tagGratitude: '#6BA368',
  tagFamily: '#C47A5A',
  tagJustice: '#8B6BAE',
  tagPrayer: '#4A9B8E',
  tagEthics: '#7A8B5A',
  tagFaith: '#B8965A',
  tagLove: '#C46A7A',

  // Borders & Dividers
  border: '#E5E7EB',
  borderDark: '#2D353E',
  divider: '#F0F0ED',
  dividerDark: '#262D35',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.5)',

  // Bookmark
  bookmarked: '#C5A355',
  unbookmarked: '#C0C4CC',
} as const;

export type ColorKey = keyof typeof Colors;

/**
 * Resolved theme colors — maps semantic names to actual values for current mode.
 */
export interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  primaryFaded: string;
  accent: string;
  accentLight: string;
  accentDark: string;
  accentFaded: string;
  background: string;
  surface: string;
  cardBackground: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  arabicText: string;
  success: string;
  error: string;
  warning: string;
  info: string;
  border: string;
  divider: string;
  overlay: string;
  bookmarked: string;
  unbookmarked: string;
  // Tag colors (not mode-dependent)
  tagPatience: string;
  tagGratitude: string;
  tagFamily: string;
  tagJustice: string;
  tagPrayer: string;
  tagEthics: string;
  tagFaith: string;
  tagLove: string;
}

export function getThemeColors(isDark: boolean): ThemeColors {
  return {
    primary: Colors.primary,
    primaryLight: Colors.primaryLight,
    primaryDark: Colors.primaryDark,
    primaryFaded: Colors.primaryFaded,
    accent: Colors.accent,
    accentLight: Colors.accentLight,
    accentDark: Colors.accentDark,
    accentFaded: Colors.accentFaded,
    background: isDark ? Colors.backgroundDark : Colors.background,
    surface: isDark ? Colors.surfaceDark : Colors.surface,
    cardBackground: isDark ? Colors.cardBackgroundDark : Colors.cardBackground,
    textPrimary: isDark ? Colors.textPrimaryDark : Colors.textPrimary,
    textSecondary: isDark ? Colors.textSecondaryDark : Colors.textSecondary,
    textMuted: isDark ? Colors.textMutedDark : Colors.textMuted,
    arabicText: isDark ? Colors.arabicTextDark : Colors.arabicText,
    success: Colors.success,
    error: Colors.error,
    warning: Colors.warning,
    info: Colors.info,
    border: isDark ? Colors.borderDark : Colors.border,
    divider: isDark ? Colors.dividerDark : Colors.divider,
    overlay: Colors.overlay,
    bookmarked: Colors.bookmarked,
    unbookmarked: Colors.unbookmarked,
    tagPatience: Colors.tagPatience,
    tagGratitude: Colors.tagGratitude,
    tagFamily: Colors.tagFamily,
    tagJustice: Colors.tagJustice,
    tagPrayer: Colors.tagPrayer,
    tagEthics: Colors.tagEthics,
    tagFaith: Colors.tagFaith,
    tagLove: Colors.tagLove,
  };
}
