/**
 * Streak Store (Zustand)
 * Tracks daily reflection streak — consecutive days the user has written at least one reflection
 */

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STREAK_KEY = 'tadabbur_streak';
const LAST_REFLECTION_KEY = 'tadabbur_last_reflection_date';

interface StreakState {
    currentStreak: number;
    longestStreak: number;
    lastReflectionDate: string | null; // YYYY-MM-DD
    isLoaded: boolean;

    /** Load saved streak data on app start */
    loadStreak: () => Promise<void>;

    /** Record that a reflection was made today. Call after saving a reflection. */
    recordReflection: () => Promise<void>;
}

function getToday(): string {
    return new Date().toISOString().split('T')[0]; // YYYY-MM-DD
}

function getYesterday(): string {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
}

export const useStreakStore = create<StreakState>((set, get) => ({
    currentStreak: 0,
    longestStreak: 0,
    lastReflectionDate: null,
    isLoaded: false,

    loadStreak: async () => {
        try {
            const raw = await AsyncStorage.getItem(STREAK_KEY);
            if (raw) {
                const data = JSON.parse(raw);
                const today = getToday();
                const yesterday = getYesterday();

                // Check if streak is still valid (last reflection was today or yesterday)
                let currentStreak = data.currentStreak || 0;
                if (data.lastReflectionDate !== today && data.lastReflectionDate !== yesterday) {
                    // Streak broken
                    currentStreak = 0;
                }

                set({
                    currentStreak,
                    longestStreak: data.longestStreak || 0,
                    lastReflectionDate: data.lastReflectionDate || null,
                    isLoaded: true,
                });
            } else {
                set({ isLoaded: true });
            }
        } catch {
            set({ isLoaded: true });
        }
    },

    recordReflection: async () => {
        const { currentStreak, longestStreak, lastReflectionDate } = get();
        const today = getToday();

        // Already recorded today
        if (lastReflectionDate === today) return;

        const yesterday = getYesterday();
        let newStreak: number;

        if (lastReflectionDate === yesterday) {
            // Continuing the streak
            newStreak = currentStreak + 1;
        } else {
            // Starting fresh
            newStreak = 1;
        }

        const newLongest = Math.max(longestStreak, newStreak);

        const data = {
            currentStreak: newStreak,
            longestStreak: newLongest,
            lastReflectionDate: today,
        };

        set({ ...data });

        try {
            await AsyncStorage.setItem(STREAK_KEY, JSON.stringify(data));
        } catch { }
    },
}));
