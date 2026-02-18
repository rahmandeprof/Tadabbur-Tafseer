/**
 * Theme Context — Dark mode support
 * 
 * Provides `useTheme()` hook returning resolved colors for current mode.
 * Persists preference in AsyncStorage. Defaults to system preference.
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getThemeColors, type ThemeColors } from './colors';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextValue {
    isDark: boolean;
    mode: ThemeMode;
    colors: ThemeColors;
    setMode: (mode: ThemeMode) => void;
    toggleTheme: () => void;
}

const THEME_STORAGE_KEY = 'app_theme_mode';

const ThemeContext = createContext<ThemeContextValue>({
    isDark: false,
    mode: 'system',
    colors: getThemeColors(false),
    setMode: () => { },
    toggleTheme: () => { },
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const systemScheme = useColorScheme();
    const [mode, setModeState] = useState<ThemeMode>('system');
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        AsyncStorage.getItem(THEME_STORAGE_KEY).then((stored) => {
            if (stored === 'light' || stored === 'dark' || stored === 'system') {
                setModeState(stored);
            }
            setLoaded(true);
        }).catch(() => setLoaded(true));
    }, []);

    const setMode = useCallback((newMode: ThemeMode) => {
        setModeState(newMode);
        AsyncStorage.setItem(THEME_STORAGE_KEY, newMode).catch(() => { });
    }, []);

    const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark';

    const toggleTheme = useCallback(() => {
        setMode(isDark ? 'light' : 'dark');
    }, [isDark, setMode]);

    const colors = useMemo(() => getThemeColors(isDark), [isDark]);

    const value = useMemo<ThemeContextValue>(() => ({
        isDark,
        mode,
        colors,
        setMode,
        toggleTheme,
    }), [isDark, mode, colors, setMode, toggleTheme]);

    if (!loaded) return null;

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme(): ThemeContextValue {
    return useContext(ThemeContext);
}
