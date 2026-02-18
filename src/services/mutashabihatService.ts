/**
 * Mutashabihat Service
 * Loads curated similar verse groups and fetches Arabic text from Quran API
 */

import mutashabihatData from '../data/mutashabihat.json';

export interface MutashabihatVerse {
    verseKey: string;
    surah: string;
    ayah: number;
    arabicText?: string;
    translationText?: string;
}

export interface MutashabihatGroup {
    id: number;
    title: string;
    description: string;
    verses: MutashabihatVerse[];
    category: string;
}

/** Get all curated mutashabihat groups */
export function getMutashabihatGroups(): MutashabihatGroup[] {
    return mutashabihatData as MutashabihatGroup[];
}

/** Get groups filtered by category */
export function getMutashabihatByCategory(category: string): MutashabihatGroup[] {
    return (mutashabihatData as MutashabihatGroup[]).filter((g) => g.category === category);
}

/** Get all unique categories */
export function getMutashabihatCategories(): string[] {
    const cats = new Set((mutashabihatData as MutashabihatGroup[]).map((g) => g.category));
    return [...cats].sort();
}

/**
 * Fetch Arabic text for a list of verse keys using the Quran API
 * Returns a map of verseKey -> arabicText
 */
export async function fetchVersesText(
    verseKeys: string[]
): Promise<Record<string, { arabic: string; translation: string }>> {
    const result: Record<string, { arabic: string; translation: string }> = {};

    // Batch by surah to minimize API calls
    const bySurah: Record<string, number[]> = {};
    for (const vk of verseKeys) {
        const [surah, ayah] = vk.split(':').map(Number);
        if (!bySurah[surah]) bySurah[surah] = [];
        bySurah[surah].push(ayah);
    }

    for (const [surahNum, ayahs] of Object.entries(bySurah)) {
        try {
            // Fetch all verses for this surah range
            const minAyah = Math.min(...ayahs);
            const maxAyah = Math.max(...ayahs);
            const url = `https://api.quran.com/api/v4/verses/by_chapter/${surahNum}?language=en&words=true&translations=131&per_page=${maxAyah}&page=1&word_fields=text_uthmani`;

            const res = await fetch(url);
            if (!res.ok) continue;
            const data = await res.json();

            for (const verse of data.verses || []) {
                const vk = verse.verse_key;
                if (verseKeys.includes(vk)) {
                    const arabic = (verse.words || [])
                        .filter((w: any) => w.char_type_name === 'word')
                        .map((w: any) => w.text_uthmani)
                        .join(' ');
                    const translation = (verse.translations?.[0]?.text || '').replace(/<[^>]*>/g, '');
                    result[vk] = { arabic, translation };
                }
            }
        } catch {
            // Silently fail for individual surah fetch errors
        }
    }

    return result;
}

/**
 * Simple word-level diff: returns indices of words that differ between two Arabic strings
 */
export function getWordDiffs(text1: string, text2: string): { diffs1: number[]; diffs2: number[] } {
    const words1 = text1.split(/\s+/);
    const words2 = text2.split(/\s+/);
    const diffs1: number[] = [];
    const diffs2: number[] = [];

    const maxLen = Math.max(words1.length, words2.length);
    for (let i = 0; i < maxLen; i++) {
        if (i >= words1.length) {
            diffs2.push(i);
        } else if (i >= words2.length) {
            diffs1.push(i);
        } else if (words1[i] !== words2[i]) {
            diffs1.push(i);
            diffs2.push(i);
        }
    }

    return { diffs1, diffs2 };
}
