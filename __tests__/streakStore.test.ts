/**
 * Streak Store Unit Tests
 */

// Mock AsyncStorage before importing the store
const mockStorage: Record<string, string> = {};
jest.mock('@react-native-async-storage/async-storage', () => ({
    getItem: jest.fn((key: string) => Promise.resolve(mockStorage[key] || null)),
    setItem: jest.fn((key: string, value: string) => {
        mockStorage[key] = value;
        return Promise.resolve();
    }),
    removeItem: jest.fn((key: string) => {
        delete mockStorage[key];
        return Promise.resolve();
    }),
}));

import { useStreakStore } from '../src/stores/streakStore';

function getToday(): string {
    return new Date().toISOString().split('T')[0];
}

function getYesterday(): string {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
}

describe('streakStore', () => {
    beforeEach(() => {
        // Reset store and storage
        useStreakStore.setState({
            currentStreak: 0,
            longestStreak: 0,
            lastReflectionDate: null,
            isLoaded: false,
        });
        Object.keys(mockStorage).forEach((key) => delete mockStorage[key]);
    });

    it('should start with zero streak', () => {
        const state = useStreakStore.getState();
        expect(state.currentStreak).toBe(0);
        expect(state.longestStreak).toBe(0);
        expect(state.lastReflectionDate).toBeNull();
    });

    it('should start a new streak on first reflection', async () => {
        await useStreakStore.getState().recordReflection();
        const state = useStreakStore.getState();
        expect(state.currentStreak).toBe(1);
        expect(state.longestStreak).toBe(1);
        expect(state.lastReflectionDate).toBe(getToday());
    });

    it('should not increment streak for multiple reflections same day', async () => {
        await useStreakStore.getState().recordReflection();
        await useStreakStore.getState().recordReflection();
        await useStreakStore.getState().recordReflection();
        const state = useStreakStore.getState();
        expect(state.currentStreak).toBe(1);
    });

    it('should increment streak when continuing from yesterday', async () => {
        // Simulate yesterday's reflection
        useStreakStore.setState({
            currentStreak: 3,
            longestStreak: 5,
            lastReflectionDate: getYesterday(),
        });

        await useStreakStore.getState().recordReflection();
        const state = useStreakStore.getState();
        expect(state.currentStreak).toBe(4);
        expect(state.longestStreak).toBe(5); // didn't beat best
        expect(state.lastReflectionDate).toBe(getToday());
    });

    it('should reset streak when gap > 1 day', async () => {
        // Simulate a reflection from 3 days ago
        const threeDaysAgo = new Date();
        threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
        useStreakStore.setState({
            currentStreak: 10,
            longestStreak: 10,
            lastReflectionDate: threeDaysAgo.toISOString().split('T')[0],
        });

        await useStreakStore.getState().recordReflection();
        const state = useStreakStore.getState();
        expect(state.currentStreak).toBe(1); // reset to 1
        expect(state.longestStreak).toBe(10); // preserved
    });

    it('should update longest streak when beating personal best', async () => {
        useStreakStore.setState({
            currentStreak: 5,
            longestStreak: 5,
            lastReflectionDate: getYesterday(),
        });

        await useStreakStore.getState().recordReflection();
        const state = useStreakStore.getState();
        expect(state.currentStreak).toBe(6);
        expect(state.longestStreak).toBe(6); // new best!
    });

    it('should persist to AsyncStorage', async () => {
        await useStreakStore.getState().recordReflection();
        const stored = JSON.parse(mockStorage['tadabbur_streak']);
        expect(stored.currentStreak).toBe(1);
        expect(stored.lastReflectionDate).toBe(getToday());
    });

    it('should load from AsyncStorage', async () => {
        mockStorage['tadabbur_streak'] = JSON.stringify({
            currentStreak: 7,
            longestStreak: 12,
            lastReflectionDate: getToday(),
        });

        await useStreakStore.getState().loadStreak();
        const state = useStreakStore.getState();
        expect(state.currentStreak).toBe(7);
        expect(state.longestStreak).toBe(12);
        expect(state.isLoaded).toBe(true);
    });

    it('should reset streak when loading stale data', async () => {
        const fiveDaysAgo = new Date();
        fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);
        mockStorage['tadabbur_streak'] = JSON.stringify({
            currentStreak: 7,
            longestStreak: 12,
            lastReflectionDate: fiveDaysAgo.toISOString().split('T')[0],
        });

        await useStreakStore.getState().loadStreak();
        const state = useStreakStore.getState();
        expect(state.currentStreak).toBe(0); // broken streak
        expect(state.longestStreak).toBe(12); // preserved
    });
});
