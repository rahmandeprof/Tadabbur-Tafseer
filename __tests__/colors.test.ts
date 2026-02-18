/**
 * Theme Colors Unit Tests
 */

import { getThemeColors } from '../src/theme/colors';

describe('getThemeColors', () => {
    it('should return light theme colors when isDark is false', () => {
        const colors = getThemeColors(false);
        expect(colors).toBeDefined();
        expect(colors.background).toBeDefined();
        expect(colors.textPrimary).toBeDefined();
        expect(colors.primary).toBeDefined();
    });

    it('should return dark theme colors when isDark is true', () => {
        const colors = getThemeColors(true);
        expect(colors).toBeDefined();
        expect(colors.background).toBeDefined();
        expect(colors.textPrimary).toBeDefined();
    });

    it('dark and light backgrounds should differ', () => {
        const light = getThemeColors(false);
        const dark = getThemeColors(true);
        expect(light.background).not.toBe(dark.background);
    });

    it('dark and light text colors should differ', () => {
        const light = getThemeColors(false);
        const dark = getThemeColors(true);
        expect(light.textPrimary).not.toBe(dark.textPrimary);
    });

    it('primary color should be the same in both themes', () => {
        const light = getThemeColors(false);
        const dark = getThemeColors(true);
        expect(light.primary).toBe(dark.primary);
    });

    it('should have all expected color keys', () => {
        const colors = getThemeColors(false);
        const expectedKeys = [
            'primary', 'primaryLight', 'primaryDark', 'primaryFaded',
            'accent', 'accentLight', 'accentDark', 'accentFaded',
            'background', 'surface', 'cardBackground',
            'textPrimary', 'textSecondary', 'textMuted', 'arabicText',
            'success', 'error', 'warning', 'info',
            'border', 'divider', 'overlay',
            'bookmarked', 'unbookmarked',
        ];
        for (const key of expectedKeys) {
            expect(colors).toHaveProperty(key);
        }
    });

    it('all color values should be valid color strings', () => {
        const colors = getThemeColors(false);
        const hexRegex = /^#([0-9A-Fa-f]{3,8})$/;
        const rgbaRegex = /^rgba?\(\s*\d+/;
        for (const [key, value] of Object.entries(colors)) {
            if (typeof value === 'string') {
                const isValid = hexRegex.test(value) || rgbaRegex.test(value);
                expect(isValid).toBe(true);
            }
        }
    });
});
