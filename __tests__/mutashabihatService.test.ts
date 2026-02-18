/**
 * Mutashabihat Service Unit Tests
 */

import {
    getMutashabihatGroups,
    getMutashabihatCategories,
    getMutashabihatByCategory,
    getWordDiffs,
} from '../src/services/mutashabihatService';

describe('mutashabihatService', () => {
    describe('getMutashabihatGroups', () => {
        it('should return an array of groups', () => {
            const groups = getMutashabihatGroups();
            expect(Array.isArray(groups)).toBe(true);
            expect(groups.length).toBeGreaterThan(0);
        });

        it('each group should have required fields', () => {
            const groups = getMutashabihatGroups();
            for (const group of groups) {
                expect(group).toHaveProperty('id');
                expect(group).toHaveProperty('title');
                expect(group).toHaveProperty('description');
                expect(group).toHaveProperty('verses');
                expect(group).toHaveProperty('category');
                expect(group.verses.length).toBeGreaterThanOrEqual(2);
            }
        });

        it('each verse should have verseKey, surah, and ayah', () => {
            const groups = getMutashabihatGroups();
            for (const group of groups) {
                for (const verse of group.verses) {
                    expect(verse).toHaveProperty('verseKey');
                    expect(verse).toHaveProperty('surah');
                    expect(verse).toHaveProperty('ayah');
                    expect(verse.verseKey).toMatch(/^\d+:\d+$/);
                }
            }
        });
    });

    describe('getMutashabihatCategories', () => {
        it('should return unique sorted categories', () => {
            const categories = getMutashabihatCategories();
            expect(Array.isArray(categories)).toBe(true);
            expect(categories.length).toBeGreaterThan(0);

            // Check sorted
            const sorted = [...categories].sort();
            expect(categories).toEqual(sorted);

            // Check unique
            const unique = [...new Set(categories)];
            expect(categories.length).toBe(unique.length);
        });
    });

    describe('getMutashabihatByCategory', () => {
        it('should filter groups by category', () => {
            const storiesGroups = getMutashabihatByCategory('stories');
            for (const group of storiesGroups) {
                expect(group.category).toBe('stories');
            }
        });

        it('should return empty array for nonexistent category', () => {
            const result = getMutashabihatByCategory('nonexistent_xyz');
            expect(result).toEqual([]);
        });
    });

    describe('getWordDiffs', () => {
        it('should return no diffs for identical texts', () => {
            const { diffs1, diffs2 } = getWordDiffs('hello world', 'hello world');
            expect(diffs1).toEqual([]);
            expect(diffs2).toEqual([]);
        });

        it('should detect single word difference', () => {
            const { diffs1, diffs2 } = getWordDiffs('the cat sat', 'the dog sat');
            expect(diffs1).toEqual([1]);
            expect(diffs2).toEqual([1]);
        });

        it('should detect multiple differences', () => {
            const { diffs1, diffs2 } = getWordDiffs('aaa bbb ccc', 'aaa xxx yyy');
            expect(diffs1).toEqual([1, 2]);
            expect(diffs2).toEqual([1, 2]);
        });

        it('should handle different length texts', () => {
            const { diffs1, diffs2 } = getWordDiffs('one two', 'one two three four');
            expect(diffs1).toEqual([]); // text1 words all match
            expect(diffs2).toEqual([2, 3]); // extra words in text2
        });

        it('should work with Arabic text', () => {
            const { diffs1, diffs2 } = getWordDiffs('بسم الله الرحمن', 'بسم الله الرحيم');
            expect(diffs1).toEqual([2]);
            expect(diffs2).toEqual([2]);
        });
    });
});
