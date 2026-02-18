/**
 * Community Store (Zustand)
 * Manages public reflections feed, likes, comments, and moderation
 */

import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export interface CommunityReflection {
    id: string;
    userId: string;
    userName: string;
    avatarUrl: string | null;
    surahNumber: number;
    ayahNumber: number;
    verseKey: string;
    content: string;
    tags: string[];
    likesCount: number;
    commentsCount: number;
    isLiked: boolean;
    createdAt: string;
}

export interface Comment {
    id: string;
    userId: string;
    userName: string;
    content: string;
    createdAt: string;
}

interface CommunityState {
    feed: CommunityReflection[];
    isLoading: boolean;
    comments: Comment[];
    isLoadingComments: boolean;

    fetchFeed: (sortBy?: 'recent' | 'popular') => Promise<void>;
    toggleLike: (reflectionId: string, userId: string) => Promise<void>;
    fetchComments: (reflectionId: string) => Promise<void>;
    addComment: (reflectionId: string, userId: string, content: string) => Promise<{ error: string | null }>;
    reportReflection: (reflectionId: string, userId: string, reason: string) => Promise<void>;
}

export const useCommunityStore = create<CommunityState>((set, get) => ({
    feed: [],
    isLoading: false,
    comments: [],
    isLoadingComments: false,

    fetchFeed: async (sortBy = 'recent') => {
        set({ isLoading: true });
        try {
            let query = supabase
                .from('reflections')
                .select(`
                    *,
                    profiles!reflections_user_id_fkey(display_name, avatar_url),
                    reflection_tags(tag),
                    likes(id, user_id)
                `)
                .eq('visibility', 'public');

            if (sortBy === 'recent') {
                query = query.order('created_at', { ascending: false });
            }

            const { data, error } = await query.limit(50);
            if (error) throw error;

            const feed: CommunityReflection[] = (data || []).map((r: any) => ({
                id: r.id,
                userId: r.user_id,
                userName: r.profiles?.display_name || 'Anonymous',
                avatarUrl: r.profiles?.avatar_url,
                surahNumber: r.surah_number,
                ayahNumber: r.ayah_number,
                verseKey: `${r.surah_number}:${r.ayah_number}`,
                content: r.content,
                tags: (r.reflection_tags || []).map((t: any) => t.tag),
                likesCount: (r.likes || []).length,
                commentsCount: 0,
                isLiked: false,
                createdAt: r.created_at,
            }));

            set({ feed, isLoading: false });
        } catch {
            set({ isLoading: false });
        }
    },

    toggleLike: async (reflectionId, userId) => {
        const item = get().feed.find((r) => r.id === reflectionId);
        if (!item) return;

        if (item.isLiked) {
            try {
                await supabase.from('likes').delete().eq('user_id', userId).eq('reflection_id', reflectionId);
            } catch { }
            set((state) => ({
                feed: state.feed.map((r) =>
                    r.id === reflectionId
                        ? { ...r, isLiked: false, likesCount: Math.max(0, r.likesCount - 1) }
                        : r
                ),
            }));
        } else {
            try {
                await supabase.from('likes').insert({ user_id: userId, reflection_id: reflectionId });
            } catch { }
            set((state) => ({
                feed: state.feed.map((r) =>
                    r.id === reflectionId
                        ? { ...r, isLiked: true, likesCount: r.likesCount + 1 }
                        : r
                ),
            }));
        }
    },

    fetchComments: async (reflectionId) => {
        set({ isLoadingComments: true });
        try {
            const { data } = await supabase
                .from('comments')
                .select('*, profiles!comments_user_id_fkey(display_name)')
                .eq('reflection_id', reflectionId)
                .order('created_at', { ascending: true });

            const comments: Comment[] = (data || []).map((c: any) => ({
                id: c.id,
                userId: c.user_id,
                userName: c.profiles?.display_name || 'Anonymous',
                content: c.content,
                createdAt: c.created_at,
            }));

            set({ comments, isLoadingComments: false });
        } catch {
            set({ isLoadingComments: false });
        }
    },

    addComment: async (reflectionId, userId, content) => {
        try {
            const { data, error } = await supabase
                .from('comments')
                .insert({ user_id: userId, reflection_id: reflectionId, content })
                .select('*, profiles!comments_user_id_fkey(display_name)')
                .single();

            if (error) return { error: error.message };

            const newComment: Comment = {
                id: data.id,
                userId: data.user_id,
                userName: data.profiles?.display_name || 'You',
                content: data.content,
                createdAt: data.created_at,
            };

            set((state) => ({
                comments: [...state.comments, newComment],
                feed: state.feed.map((r) =>
                    r.id === reflectionId ? { ...r, commentsCount: r.commentsCount + 1 } : r
                ),
            }));

            return { error: null };
        } catch (e: any) {
            return { error: e.message || 'Failed to add comment' };
        }
    },

    /**
     * Report a reflection — inserts into `reports` table in Supabase
     * SQL to create the table:
     *   CREATE TABLE reports (
     *     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     *     reporter_id UUID REFERENCES profiles(id),
     *     reflection_id UUID REFERENCES reflections(id),
     *     reason TEXT NOT NULL,
     *     status TEXT DEFAULT 'pending',
     *     created_at TIMESTAMPTZ DEFAULT NOW()
     *   );
     */
    reportReflection: async (reflectionId, userId, reason) => {
        try {
            await supabase.from('reports').insert({
                reporter_id: userId,
                reflection_id: reflectionId,
                reason,
                status: 'pending',
            });
            // Optimistically hide the reported reflection from feed
            set((state) => ({
                feed: state.feed.filter((r) => r.id !== reflectionId),
            }));
        } catch (e) {
            console.warn('Failed to report reflection:', e);
        }
    },
}));
