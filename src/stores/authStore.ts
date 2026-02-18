/**
 * Auth Store (Zustand)
 * Manages authentication state with Supabase — email + social login
 */

import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import type { Session, User } from '@supabase/supabase-js';

export interface UserProfile {
    id: string;
    displayName: string | null;
    avatarUrl: string | null;
    preferredLanguage: string;
    preferredTranslation: string;
    privacyMode: 'private' | 'followers' | 'public';
}

interface AuthState {
    session: Session | null;
    user: User | null;
    profile: UserProfile | null;
    isLoading: boolean;
    isInitialized: boolean;

    // Actions
    initialize: () => Promise<void>;
    signInWithEmail: (email: string, password: string) => Promise<{ error: string | null }>;
    signUpWithEmail: (email: string, password: string, displayName: string) => Promise<{ error: string | null }>;
    signInWithGoogle: () => Promise<{ error: string | null }>;
    signOut: () => Promise<void>;
    fetchProfile: () => Promise<void>;
    updateProfile: (updates: Partial<UserProfile>) => Promise<{ error: string | null }>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    session: null,
    user: null,
    profile: null,
    isLoading: false,
    isInitialized: false,

    initialize: async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            set({ session, user: session?.user ?? null, isInitialized: true });
            if (session?.user) {
                await get().fetchProfile();
            }
        } catch {
            set({ isInitialized: true });
        }

        // Listen for auth changes
        supabase.auth.onAuthStateChange(async (_event, session) => {
            set({ session, user: session?.user ?? null });
            if (session?.user) {
                await get().fetchProfile();
            } else {
                set({ profile: null });
            }
        });
    },

    signInWithEmail: async (email, password) => {
        set({ isLoading: true });
        try {
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            set({ isLoading: false });
            return { error: error?.message ?? null };
        } catch (e: any) {
            set({ isLoading: false });
            return { error: e.message || 'Sign in failed' };
        }
    },

    signUpWithEmail: async (email, password, displayName) => {
        set({ isLoading: true });
        try {
            const { data, error } = await supabase.auth.signUp({ email, password });
            if (error) {
                set({ isLoading: false });
                return { error: error.message };
            }
            if (data.user) {
                await supabase.from('profiles').insert({
                    id: data.user.id,
                    display_name: displayName,
                    preferred_language: 'en',
                    preferred_translation: 'en.sahih',
                    privacy_mode: 'private',
                });
            }
            set({ isLoading: false });
            return { error: null };
        } catch (e: any) {
            set({ isLoading: false });
            return { error: e.message || 'Sign up failed' };
        }
    },

    signInWithGoogle: async () => {
        set({ isLoading: true });
        try {
            const redirectTo = makeRedirectUri({ scheme: 'quran-reflections' });
            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: { redirectTo, skipBrowserRedirect: true },
            });
            if (error) {
                set({ isLoading: false });
                return { error: error.message };
            }
            if (data.url) {
                const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
                if (result.type === 'success' && result.url) {
                    // Extract tokens from the redirect URL
                    const url = new URL(result.url);
                    const params = new URLSearchParams(url.hash.substring(1));
                    const accessToken = params.get('access_token');
                    const refreshToken = params.get('refresh_token');
                    if (accessToken && refreshToken) {
                        await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
                    }
                }
            }
            set({ isLoading: false });
            return { error: null };
        } catch (e: any) {
            set({ isLoading: false });
            return { error: e.message || 'Google sign in failed' };
        }
    },

    signOut: async () => {
        await supabase.auth.signOut();
        set({ session: null, user: null, profile: null });
    },

    fetchProfile: async () => {
        const user = get().user;
        if (!user) return;
        try {
            const { data } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();

            if (data) {
                set({
                    profile: {
                        id: data.id,
                        displayName: data.display_name,
                        avatarUrl: data.avatar_url,
                        preferredLanguage: data.preferred_language || 'en',
                        preferredTranslation: data.preferred_translation || 'en.sahih',
                        privacyMode: data.privacy_mode || 'private',
                    },
                });
            } else {
                // Auto-create profile from OAuth metadata (Google/Apple)
                const meta = user.user_metadata || {};
                const displayName = meta.full_name || meta.name || user.email?.split('@')[0] || 'User';
                const avatarUrl = meta.avatar_url || meta.picture || null;

                const { data: created } = await supabase
                    .from('profiles')
                    .upsert({
                        id: user.id,
                        display_name: displayName,
                        avatar_url: avatarUrl,
                        preferred_language: 'en',
                        preferred_translation: 'en.sahih',
                        privacy_mode: 'private',
                    }, { onConflict: 'id' })
                    .select()
                    .single();

                if (created) {
                    set({
                        profile: {
                            id: created.id,
                            displayName: created.display_name,
                            avatarUrl: created.avatar_url,
                            preferredLanguage: created.preferred_language || 'en',
                            preferredTranslation: created.preferred_translation || 'en.sahih',
                            privacyMode: created.privacy_mode || 'private',
                        },
                    });
                }
            }
        } catch { }
    },

    updateProfile: async (updates) => {
        const user = get().user;
        if (!user) return { error: 'Not authenticated' };
        try {
            const dbUpdates: Record<string, any> = {};
            if (updates.displayName !== undefined) dbUpdates.display_name = updates.displayName;
            if (updates.avatarUrl !== undefined) dbUpdates.avatar_url = updates.avatarUrl;
            if (updates.preferredLanguage !== undefined) dbUpdates.preferred_language = updates.preferredLanguage;
            if (updates.preferredTranslation !== undefined) dbUpdates.preferred_translation = updates.preferredTranslation;
            if (updates.privacyMode !== undefined) dbUpdates.privacy_mode = updates.privacyMode;

            const { error } = await supabase
                .from('profiles')
                .update(dbUpdates)
                .eq('id', user.id);
            if (error) return { error: error.message };
            set((state) => ({
                profile: state.profile ? { ...state.profile, ...updates } : null,
            }));
            return { error: null };
        } catch (e: any) {
            return { error: e.message || 'Update failed' };
        }
    },
}));
