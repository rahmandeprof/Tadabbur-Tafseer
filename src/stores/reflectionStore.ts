/**
 * Reflection Store (Zustand)
 * Manages personal reflections/tadabbur CRUD with offline support
 */

import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Reflection {
    id: string;
    userId: string;
    surahNumber: number;
    ayahNumber: number;
    verseKey: string;
    content: string;
    tags: string[];
    visibility: 'private' | 'followers' | 'public';
    promptUsed: string | null;
    createdAt: string;
    updatedAt: string;
}

interface ReflectionState {
    reflections: Reflection[];
    isLoading: boolean;
    currentReflection: Reflection | null;

    // Actions
    fetchReflections: (userId: string) => Promise<void>;
    fetchReflectionForVerse: (userId: string, verseKey: string) => Promise<Reflection | null>;
    saveReflection: (reflection: Omit<Reflection, 'id' | 'createdAt' | 'updatedAt'>) => Promise<{ error: string | null }>;
    updateReflection: (id: string, updates: Partial<Reflection>) => Promise<{ error: string | null }>;
    deleteReflection: (id: string) => Promise<{ error: string | null }>;
    setCurrentReflection: (reflection: Reflection | null) => void;
}

const LOCAL_REFLECTIONS_KEY = 'local_reflections';

async function getLocalReflections(): Promise<Reflection[]> {
    try {
        const raw = await AsyncStorage.getItem(LOCAL_REFLECTIONS_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

async function saveLocalReflections(reflections: Reflection[]): Promise<void> {
    try {
        await AsyncStorage.setItem(LOCAL_REFLECTIONS_KEY, JSON.stringify(reflections));
    } catch { }
}

export const useReflectionStore = create<ReflectionState>((set, get) => ({
    reflections: [],
    isLoading: false,
    currentReflection: null,

    fetchReflections: async (userId) => {
        set({ isLoading: true });
        try {
            const { data, error } = await supabase
                .from('reflections')
                .select('*, reflection_tags(tag)')
                .eq('user_id', userId)
                .order('updated_at', { ascending: false });

            if (error) throw error;

            const reflections: Reflection[] = (data || []).map((r: any) => ({
                id: r.id,
                userId: r.user_id,
                surahNumber: r.surah_number,
                ayahNumber: r.ayah_number,
                verseKey: `${r.surah_number}:${r.ayah_number}`,
                content: r.content,
                tags: (r.reflection_tags || []).map((t: any) => t.tag),
                visibility: r.visibility,
                promptUsed: r.prompt_used,
                createdAt: r.created_at,
                updatedAt: r.updated_at,
            }));

            set({ reflections, isLoading: false });
            await saveLocalReflections(reflections);
        } catch {
            // Fallback to local reflections
            const local = await getLocalReflections();
            set({ reflections: local, isLoading: false });
        }
    },

    fetchReflectionForVerse: async (userId, verseKey) => {
        const [surah, ayah] = verseKey.split(':').map(Number);
        try {
            const { data } = await supabase
                .from('reflections')
                .select('*, reflection_tags(tag)')
                .eq('user_id', userId)
                .eq('surah_number', surah)
                .eq('ayah_number', ayah)
                .order('updated_at', { ascending: false })
                .limit(1)
                .single();

            if (!data) return null;
            return {
                id: data.id,
                userId: data.user_id,
                surahNumber: data.surah_number,
                ayahNumber: data.ayah_number,
                verseKey,
                content: data.content,
                tags: (data.reflection_tags || []).map((t: any) => t.tag),
                visibility: data.visibility,
                promptUsed: data.prompt_used,
                createdAt: data.created_at,
                updatedAt: data.updated_at,
            };
        } catch {
            return null;
        }
    },

    saveReflection: async (reflection) => {
        try {
            const [surah, ayah] = reflection.verseKey.split(':').map(Number);
            const { data, error } = await supabase
                .from('reflections')
                .insert({
                    user_id: reflection.userId,
                    surah_number: surah,
                    ayah_number: ayah,
                    content: reflection.content,
                    visibility: reflection.visibility,
                    prompt_used: reflection.promptUsed,
                })
                .select()
                .single();

            if (error) return { error: error.message };

            // Save tags
            if (reflection.tags.length > 0 && data) {
                await supabase.from('reflection_tags').insert(
                    reflection.tags.map((tag) => ({
                        reflection_id: data.id,
                        tag,
                    }))
                );
            }

            // Save version history
            if (data) {
                await supabase.from('reflection_versions').insert({
                    reflection_id: data.id,
                    content: reflection.content,
                });
            }

            // Update local state
            const newReflection: Reflection = {
                ...reflection,
                id: data.id,
                surahNumber: surah,
                ayahNumber: ayah,
                createdAt: data.created_at,
                updatedAt: data.updated_at,
            };

            set((state) => ({
                reflections: [newReflection, ...state.reflections],
            }));

            return { error: null };
        } catch (e: any) {
            return { error: e.message || 'Failed to save reflection' };
        }
    },

    updateReflection: async (id, updates) => {
        try {
            const dbUpdates: Record<string, any> = {};
            if (updates.content !== undefined) dbUpdates.content = updates.content;
            if (updates.visibility !== undefined) dbUpdates.visibility = updates.visibility;
            dbUpdates.updated_at = new Date().toISOString();

            const { error } = await supabase
                .from('reflections')
                .update(dbUpdates)
                .eq('id', id);

            if (error) return { error: error.message };

            // Save version history if content changed
            if (updates.content) {
                await supabase.from('reflection_versions').insert({
                    reflection_id: id,
                    content: updates.content,
                });
            }

            // Update tags if changed
            if (updates.tags) {
                await supabase.from('reflection_tags').delete().eq('reflection_id', id);
                if (updates.tags.length > 0) {
                    await supabase.from('reflection_tags').insert(
                        updates.tags.map((tag) => ({ reflection_id: id, tag }))
                    );
                }
            }

            set((state) => ({
                reflections: state.reflections.map((r) =>
                    r.id === id ? { ...r, ...updates, updatedAt: dbUpdates.updated_at } : r
                ),
            }));

            return { error: null };
        } catch (e: any) {
            return { error: e.message || 'Failed to update' };
        }
    },

    deleteReflection: async (id) => {
        try {
            const { error } = await supabase.from('reflections').delete().eq('id', id);
            if (error) return { error: error.message };
            set((state) => ({
                reflections: state.reflections.filter((r) => r.id !== id),
            }));
            return { error: null };
        } catch (e: any) {
            return { error: e.message || 'Failed to delete' };
        }
    },

    setCurrentReflection: (reflection) => set({ currentReflection: reflection }),
}));
