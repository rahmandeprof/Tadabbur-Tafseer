/**
 * Supabase Client Configuration
 * 
 * Uses expo-secure-store for secure token storage on mobile.
 * Replace SUPABASE_URL and SUPABASE_ANON_KEY with your project credentials.
 */

import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// TODO: Replace with your Supabase project credentials
const SUPABASE_URL = 'https://xytfywddkjhsoxactpdy.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh5dGZ5d2Rka2poc294YWN0cGR5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE0MTIxOTcsImV4cCI6MjA4Njk4ODE5N30.rTIfLBPdC-2Pg7Vky7qwOZuTztdjf5gLU9ayZdwBbAw';

// Secure storage adapter for auth tokens
const ExpoSecureStoreAdapter = {
    getItem: async (key: string): Promise<string | null> => {
        if (Platform.OS === 'web') {
            try {
                return localStorage.getItem(key);
            } catch {
                return null;
            }
        }
        return SecureStore.getItemAsync(key);
    },
    setItem: async (key: string, value: string): Promise<void> => {
        if (Platform.OS === 'web') {
            try {
                localStorage.setItem(key, value);
            } catch { }
            return;
        }
        await SecureStore.setItemAsync(key, value);
    },
    removeItem: async (key: string): Promise<void> => {
        if (Platform.OS === 'web') {
            try {
                localStorage.removeItem(key);
            } catch { }
            return;
        }
        await SecureStore.deleteItemAsync(key);
    },
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        storage: ExpoSecureStoreAdapter,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});

export default supabase;
