/**
 * Qur'an Reflections App — Typography System
 */

import { Platform, TextStyle } from 'react-native';

export const FontFamilies = {
    // Arabic display — system Arabic fonts (Amiri can be loaded via expo-font later)
    arabic: Platform.select({
        ios: 'Geeza Pro',
        android: 'serif',
        default: 'serif',
    }),
    // Latin text
    latin: Platform.select({
        ios: 'System',
        android: 'Roboto',
        default: 'System',
    }),
    // Monospace for verse references
    mono: Platform.select({
        ios: 'Menlo',
        android: 'monospace',
        default: 'monospace',
    }),
} as const;

export const FontSizes = {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    xxxl: 30,
    // Arabic-specific sizes (larger for readability)
    arabicSm: 20,
    arabicMd: 26,
    arabicLg: 32,
    arabicXl: 38,
} as const;

export const LineHeights = {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.7,
    arabic: 2.0, // Arabic needs more line height for diacritics
} as const;

export const Typography = {
    // Headings
    h1: {
        fontSize: FontSizes.xxxl,
        fontWeight: '700',
        lineHeight: FontSizes.xxxl * LineHeights.tight,
    } as TextStyle,
    h2: {
        fontSize: FontSizes.xxl,
        fontWeight: '600',
        lineHeight: FontSizes.xxl * LineHeights.tight,
    } as TextStyle,
    h3: {
        fontSize: FontSizes.xl,
        fontWeight: '600',
        lineHeight: FontSizes.xl * LineHeights.normal,
    } as TextStyle,

    // Body
    body: {
        fontSize: FontSizes.md,
        fontWeight: '400',
        lineHeight: FontSizes.md * LineHeights.normal,
    } as TextStyle,
    bodySmall: {
        fontSize: FontSizes.sm,
        fontWeight: '400',
        lineHeight: FontSizes.sm * LineHeights.normal,
    } as TextStyle,
    caption: {
        fontSize: FontSizes.xs,
        fontWeight: '400',
        lineHeight: FontSizes.xs * LineHeights.normal,
    } as TextStyle,

    // Arabic Qur'an text
    arabicVerse: {
        fontFamily: FontFamilies.arabic,
        fontSize: FontSizes.arabicLg,
        lineHeight: FontSizes.arabicLg * LineHeights.arabic,
        textAlign: 'right' as const,
        writingDirection: 'rtl' as const,
    } as TextStyle,
    arabicVerseSmall: {
        fontFamily: FontFamilies.arabic,
        fontSize: FontSizes.arabicMd,
        lineHeight: FontSizes.arabicMd * LineHeights.arabic,
        textAlign: 'right' as const,
        writingDirection: 'rtl' as const,
    } as TextStyle,
    arabicSurahName: {
        fontFamily: FontFamilies.arabic,
        fontSize: FontSizes.arabicMd,
        lineHeight: FontSizes.arabicMd * LineHeights.normal,
        textAlign: 'right' as const,
        writingDirection: 'rtl' as const,
    } as TextStyle,

    // Labels
    label: {
        fontSize: FontSizes.sm,
        fontWeight: '600',
        letterSpacing: 0.5,
        textTransform: 'uppercase' as const,
    } as TextStyle,
    tag: {
        fontSize: FontSizes.xs,
        fontWeight: '600',
        letterSpacing: 0.3,
    } as TextStyle,

    // Verse reference (e.g., "2:286")
    verseRef: {
        fontFamily: FontFamilies.mono,
        fontSize: FontSizes.sm,
        fontWeight: '500',
    } as TextStyle,
} as const;
