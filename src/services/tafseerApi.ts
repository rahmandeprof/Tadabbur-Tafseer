/**
 * Tafseer Service
 * 
 * Fetches scholarly explanations (tafseer) for Qur'an verses.
 * Primary: Quran.com API v4  |  Fallback: quran-tafseer.com
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Types ──────────────────────────────────────────────

export interface TafseerEntry {
    id: number;
    text: string;
    resourceName: string;
    languageName: string;
}

export interface TafseerResource {
    id: number;
    name: string;
    authorName: string;
    slug: string;
    languageName: string;
}

// ── Cache ──────────────────────────────────────────────

const CACHE_PREFIX = 'tafseer_cache_';
const CACHE_EXPIRY = 14 * 24 * 60 * 60 * 1000; // 14 days

async function getCached<T>(key: string): Promise<T | null> {
    try {
        const raw = await AsyncStorage.getItem(`${CACHE_PREFIX}${key}`);
        if (!raw) return null;
        const { data, timestamp } = JSON.parse(raw);
        if (Date.now() - timestamp > CACHE_EXPIRY) return null;
        return data as T;
    } catch {
        return null;
    }
}

async function setCache<T>(key: string, data: T): Promise<void> {
    try {
        await AsyncStorage.setItem(
            `${CACHE_PREFIX}${key}`,
            JSON.stringify({ data, timestamp: Date.now() })
        );
    } catch { }
}

// ── API ────────────────────────────────────────────────

const QURAN_API_BASE = 'https://api.quran.com/api/v4';

/**
 * Get available tafseer resources
 */
export async function getAvailableTafseers(): Promise<TafseerResource[]> {
    const cached = await getCached<TafseerResource[]>('tafseer_list');
    if (cached) return cached;

    try {
        const res = await fetch(`${QURAN_API_BASE}/resources/tafsirs`);
        const json = await res.json();
        const tafseers: TafseerResource[] = json.tafsirs.map((t: any) => ({
            id: t.id,
            name: t.name,
            authorName: t.author_name,
            slug: t.slug,
            languageName: t.language_name,
        }));
        await setCache('tafseer_list', tafseers);
        return tafseers;
    } catch {
        // Default popular tafseers
        return [
            { id: 169, name: 'Tafsir Ibn Kathir', authorName: 'Ibn Kathir', slug: 'ibn-kathir', languageName: 'english' },
            { id: 17, name: 'Tafsir al-Jalalayn', authorName: 'Jalal ad-Din al-Mahalli & Jalal ad-Din as-Suyuti', slug: 'al-jalalayn', languageName: 'arabic' },
            { id: 171, name: 'Tafheem-ul-Quran', authorName: 'Syed Abul Ala Maududi', slug: 'tafheem', languageName: 'english' },
        ];
    }
}

/**
 * Get tafseer for a specific verse
 * @param verseKey - e.g., "2:255"  
 * @param tafsirId - resource ID from getAvailableTafseers()
 */
export async function getTafseerForVerse(
    verseKey: string,
    tafsirId: number = 169 // Ibn Kathir English
): Promise<TafseerEntry | null> {
    const cacheKey = `tafseer_${tafsirId}_${verseKey}`;
    const cached = await getCached<TafseerEntry>(cacheKey);
    if (cached) return cached;

    try {
        const res = await fetch(`${QURAN_API_BASE}/tafsirs/${tafsirId}/by_ayah/${verseKey}`);
        if (!res.ok) return null;
        const json = await res.json();
        const tafsir = json.tafsir;
        const entry: TafseerEntry = {
            id: tafsir.id || tafsirId,
            text: (tafsir.text || '').replace(/<[^>]*>/g, ''), // Strip HTML
            resourceName: tafsir.resource_name || 'Tafsir',
            languageName: tafsir.language_name || 'english',
        };
        await setCache(cacheKey, entry);
        return entry;
    } catch {
        return null;
    }
}
