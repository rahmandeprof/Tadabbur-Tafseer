/**
 * Bookmark Store (Zustand)
 * Manages verse bookmarks with Supabase sync + local fallback
 */

import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Bookmark {
    id: string;
    userId: string;
    surahNumber: number;
    ayahNumber: number;
    verseKey: string;
    createdAt: string;
}

interface BookmarkState {
    bookmarks: Bookmark[];
    isLoading: boolean;

    fetchBookmarks: (userId: string) => Promise<void>;
    toggleBookmark: (userId: string, verseKey: string) => Promise<void>;
    isBookmarked: (verseKey: string) => boolean;
}

const LOCAL_BOOKMARKS_KEY = 'local_bookmarks';

export const useBookmarkStore = create<BookmarkState>((set, get) => ({
    bookmarks: [],
    isLoading: false,

    fetchBookmarks: async (userId) => {
        set({ isLoading: true });
        try {
            const { data, error } = await supabase
                .from('bookmarks')
                .select('*')
                .eq('user_id', userId)
                .order('created_at', { ascending: false });

            if (error) throw error;

            const bookmarks: Bookmark[] = (data || []).map((b: any) => ({
                id: b.id,
                userId: b.user_id,
                surahNumber: b.surah_number,
                ayahNumber: b.ayah_number,
                verseKey: `${b.surah_number}:${b.ayah_number}`,
                createdAt: b.created_at,
            }));

            set({ bookmarks, isLoading: false });
            await AsyncStorage.setItem(LOCAL_BOOKMARKS_KEY, JSON.stringify(bookmarks));
        } catch {
            // Fallback to local
            try {
                const raw = await AsyncStorage.getItem(LOCAL_BOOKMARKS_KEY);
                set({ bookmarks: raw ? JSON.parse(raw) : [], isLoading: false });
            } catch {
                set({ isLoading: false });
            }
        }
    },

    toggleBookmark: async (userId, verseKey) => {
        const existing = get().bookmarks.find((b) => b.verseKey === verseKey);
        const [surah, ayah] = verseKey.split(':').map(Number);

        if (existing) {
            // Remove
            try {
                await supabase.from('bookmarks').delete().eq('id', existing.id);
            } catch { }
            set((state) => ({
                bookmarks: state.bookmarks.filter((b) => b.id !== existing.id),
            }));
        } else {
            // Add
            try {
                const { data } = await supabase
                    .from('bookmarks')
                    .insert({ user_id: userId, surah_number: surah, ayah_number: ayah })
                    .select()
                    .single();

                if (data) {
                    const newBookmark: Bookmark = {
                        id: data.id,
                        userId: data.user_id,
                        surahNumber: surah,
                        ayahNumber: ayah,
                        verseKey,
                        createdAt: data.created_at,
                    };
                    set((state) => ({ bookmarks: [newBookmark, ...state.bookmarks] }));
                }
            } catch {
                // Optimistic local add
                const localBookmark: Bookmark = {
                    id: `local_${Date.now()}`,
                    userId,
                    surahNumber: surah,
                    ayahNumber: ayah,
                    verseKey,
                    createdAt: new Date().toISOString(),
                };
                set((state) => ({ bookmarks: [localBookmark, ...state.bookmarks] }));
            }
        }
    },

    isBookmarked: (verseKey) => {
        return get().bookmarks.some((b) => b.verseKey === verseKey);
    },
}));
