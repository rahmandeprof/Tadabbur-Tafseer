/**
 * Qur'an API Service
 * 
 * Primary: Quran.com API v4 (api.quran.com/api/v4)
 * Fallback: alquran.cloud API (no auth required)
 * 
 * All responses are cached locally via AsyncStorage for offline support.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Types ──────────────────────────────────────────────

export interface Surah {
    id: number;
    revelationPlace: string;
    revelationOrder: number;
    bismillahPre: boolean;
    nameSimple: string;
    nameComplex: string;
    nameArabic: string;
    versesCount: number;
    pages: number[];
    translatedName: {
        languageName: string;
        name: string;
    };
}

export interface Verse {
    id: number;
    verseNumber: number;
    verseKey: string; // e.g., "2:255"
    textUthmani: string; // Arabic text
    textSimple: string;
    juzNumber: number;
    hizbNumber: number;
    rubElHizbNumber: number;
    pageNumber: number;
    sajdahNumber: number | null;
}

export interface Translation {
    id: number;
    resourceId: number;
    text: string;
}

export interface VerseWithTranslation extends Verse {
    translations: Translation[];
}

export interface TranslationResource {
    id: number;
    name: string;
    authorName: string;
    slug: string;
    languageName: string;
}

// ── Cache Helpers ──────────────────────────────────────

const CACHE_PREFIX = 'quran_cache_';
const CACHE_EXPIRY = 7 * 24 * 60 * 60 * 1000; // 7 days

async function getCached<T>(key: string): Promise<T | null> {
    try {
        const raw = await AsyncStorage.getItem(`${CACHE_PREFIX}${key}`);
        if (!raw) return null;
        const { data, timestamp } = JSON.parse(raw);
        if (Date.now() - timestamp > CACHE_EXPIRY) {
            await AsyncStorage.removeItem(`${CACHE_PREFIX}${key}`);
            return null;
        }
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
    } catch {
        // Silently fail on cache write
    }
}

// ── Quran.com API v4 ───────────────────────────────────

const QURAN_API_BASE = 'https://api.quran.com/api/v4';

async function fetchQuranAPI<T>(endpoint: string): Promise<T> {
    const res = await fetch(`${QURAN_API_BASE}${endpoint}`, {
        headers: { 'Accept': 'application/json' },
    });
    if (!res.ok) throw new Error(`Quran API error: ${res.status}`);
    return res.json();
}

// ── Fallback: alquran.cloud ────────────────────────────

const ALQURAN_API_BASE = 'https://api.alquran.cloud/v1';

async function fetchAlquranCloud<T>(endpoint: string): Promise<T> {
    const res = await fetch(`${ALQURAN_API_BASE}${endpoint}`);
    if (!res.ok) throw new Error(`AlQuran Cloud API error: ${res.status}`);
    const json = await res.json();
    return json.data;
}

// ── Public API ─────────────────────────────────────────

/**
 * Fetch all 114 surahs with metadata
 */
export async function getAllSurahs(): Promise<Surah[]> {
    const cached = await getCached<Surah[]>('all_surahs');
    if (cached) return cached;

    try {
        // Primary: Quran.com API v4
        const response = await fetchQuranAPI<{ chapters: any[] }>('/chapters');
        const surahs: Surah[] = response.chapters.map((ch: any) => ({
            id: ch.id,
            revelationPlace: ch.revelation_place,
            revelationOrder: ch.revelation_order,
            bismillahPre: ch.bismillah_pre,
            nameSimple: ch.name_simple,
            nameComplex: ch.name_complex,
            nameArabic: ch.name_arabic,
            versesCount: ch.verses_count,
            pages: ch.pages,
            translatedName: {
                languageName: ch.translated_name.language_name,
                name: ch.translated_name.name,
            },
        }));
        await setCache('all_surahs', surahs);
        return surahs;
    } catch {
        // Fallback: alquran.cloud
        const data = await fetchAlquranCloud<any[]>('/surah');
        const surahs: Surah[] = data.map((s: any) => ({
            id: s.number,
            revelationPlace: s.revelationType.toLowerCase(),
            revelationOrder: s.number, // alquran.cloud doesn't provide revelation order
            bismillahPre: s.number !== 1 && s.number !== 9,
            nameSimple: s.englishName,
            nameComplex: s.englishName,
            nameArabic: s.name,
            versesCount: s.numberOfAyahs,
            pages: [],
            translatedName: {
                languageName: 'english',
                name: s.englishNameTranslation,
            },
        }));
        await setCache('all_surahs', surahs);
        return surahs;
    }
}

/**
 * Fetch verses for a surah with Arabic text
 */
export async function getVersesBySurah(
    surahId: number,
    page: number = 1,
    perPage: number = 50
): Promise<{ verses: Verse[]; totalPages: number }> {
    const cacheKey = `verses_${surahId}_p${page}`;
    const cached = await getCached<{ verses: Verse[]; totalPages: number }>(cacheKey);
    if (cached) return cached;

    try {
        const response = await fetchQuranAPI<any>(
            `/verses/by_chapter/${surahId}?language=en&words=false&page=${page}&per_page=${perPage}&fields=text_uthmani,text_imlaei`
        );
        const result = {
            verses: response.verses.map((v: any) => ({
                id: v.id,
                verseNumber: v.verse_number,
                verseKey: v.verse_key,
                textUthmani: v.text_uthmani,
                textSimple: v.text_imlaei || v.text_uthmani,
                juzNumber: v.juz_number,
                hizbNumber: v.hizb_number,
                rubElHizbNumber: v.rub_el_hizb_number,
                pageNumber: v.page_number,
                sajdahNumber: v.sajdah_number || null,
            })),
            totalPages: response.pagination?.total_pages || 1,
        };
        await setCache(cacheKey, result);
        return result;
    } catch {
        // Fallback
        const data = await fetchAlquranCloud<any>(`/surah/${surahId}`);
        const result = {
            verses: data.ayahs.map((a: any) => ({
                id: a.number,
                verseNumber: a.numberInSurah,
                verseKey: `${surahId}:${a.numberInSurah}`,
                textUthmani: a.text,
                textSimple: a.text,
                juzNumber: a.juz,
                hizbNumber: a.hizbQuarter,
                rubElHizbNumber: 0,
                pageNumber: a.page,
                sajdahNumber: a.sajda ? a.number : null,
            })),
            totalPages: 1,
        };
        await setCache(cacheKey, result);
        return result;
    }
}

/**
 * Fetch verses with translation
 */
export async function getVersesWithTranslation(
    surahId: number,
    translationId: number = 131, // Sahih International
    page: number = 1,
    perPage: number = 50
): Promise<{ verses: VerseWithTranslation[]; totalPages: number }> {
    const cacheKey = `verses_trans_${surahId}_${translationId}_p${page}`;
    const cached = await getCached<{ verses: VerseWithTranslation[]; totalPages: number }>(cacheKey);
    if (cached) return cached;

    try {
        const response = await fetchQuranAPI<any>(
            `/verses/by_chapter/${surahId}?language=en&translations=${translationId}&fields=text_uthmani,text_imlaei&page=${page}&per_page=${perPage}`
        );
        const result = {
            verses: response.verses.map((v: any) => ({
                id: v.id,
                verseNumber: v.verse_number,
                verseKey: v.verse_key,
                textUthmani: v.text_uthmani,
                textSimple: v.text_imlaei || v.text_uthmani,
                juzNumber: v.juz_number,
                hizbNumber: v.hizb_number,
                rubElHizbNumber: v.rub_el_hizb_number,
                pageNumber: v.page_number,
                sajdahNumber: v.sajdah_number || null,
                translations: (v.translations || []).map((t: any) => ({
                    id: t.id,
                    resourceId: t.resource_id,
                    text: t.text?.replace(/<[^>]*>/g, '') || '', // Strip HTML tags
                })),
            })),
            totalPages: response.pagination?.total_pages || 1,
        };
        await setCache(cacheKey, result);
        return result;
    } catch {
        // Fallback with alquran.cloud - get English translation
        const [arabicData, enData] = await Promise.all([
            fetchAlquranCloud<any>(`/surah/${surahId}`),
            fetchAlquranCloud<any>(`/surah/${surahId}/en.sahih`),
        ]);
        const result = {
            verses: arabicData.ayahs.map((a: any, i: number) => ({
                id: a.number,
                verseNumber: a.numberInSurah,
                verseKey: `${surahId}:${a.numberInSurah}`,
                textUthmani: a.text,
                textSimple: a.text,
                juzNumber: a.juz,
                hizbNumber: a.hizbQuarter,
                rubElHizbNumber: 0,
                pageNumber: a.page,
                sajdahNumber: a.sajda ? a.number : null,
                translations: [{
                    id: 0,
                    resourceId: 131,
                    text: enData.ayahs[i]?.text || '',
                }],
            })),
            totalPages: 1,
        };
        await setCache(cacheKey, result);
        return result;
    }
}

/**
 * Get available translations list
 */
export async function getAvailableTranslations(): Promise<TranslationResource[]> {
    const cached = await getCached<TranslationResource[]>('translations_list');
    if (cached) return cached;

    try {
        const response = await fetchQuranAPI<any>('/resources/translations');
        const translations: TranslationResource[] = response.translations.map((t: any) => ({
            id: t.id,
            name: t.name,
            authorName: t.author_name,
            slug: t.slug,
            languageName: t.language_name,
        }));
        await setCache('translations_list', translations);
        return translations;
    } catch {
        // Return default set on failure
        return [
            { id: 131, name: 'Sahih International', authorName: 'Sahih International', slug: 'sahih-international', languageName: 'english' },
            { id: 20, name: 'Pickthall', authorName: 'Mohammed Marmaduke William Pickthall', slug: 'pickthall', languageName: 'english' },
            { id: 22, name: 'Yusuf Ali', authorName: 'Abdullah Yusuf Ali', slug: 'yusuf-ali', languageName: 'english' },
        ];
    }
}

/**
 * Search verses
 */
export async function searchVerses(
    query: string,
    page: number = 1,
    size: number = 20
): Promise<{ results: any[]; totalResults: number }> {
    try {
        const response = await fetchQuranAPI<any>(
            `/search?q=${encodeURIComponent(query)}&size=${size}&page=${page}&language=en`
        );
        return {
            results: response.search?.results || [],
            totalResults: response.search?.total_results || 0,
        };
    } catch {
        return { results: [], totalResults: 0 };
    }
}
