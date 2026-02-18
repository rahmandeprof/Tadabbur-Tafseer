/**
 * Root Layout — Qur'an Reflections App
 * Initializes auth, checks onboarding, provides navigation stack
 */

import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-native-reanimated';

import { useAuthStore } from '@/src/stores/authStore';
import { ThemeProvider, useTheme } from '@/src/theme';
import { configureNotifications } from '@/src/services/notificationService';

configureNotifications();

function RootLayoutInner() {
  const { isInitialized, initialize, session } = useAuthStore();
  const { colors, isDark } = useTheme();
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);

  useEffect(() => {
    initialize();
    checkOnboarding();
  }, []);

  const checkOnboarding = async () => {
    try {
      const done = await AsyncStorage.getItem('onboarding_complete');
      setOnboardingDone(done === 'true');
    } catch {
      setOnboardingDone(true);
    }
  };

  if (!isInitialized || onboardingDone === null) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        {!onboardingDone && !session && (
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        )}
        {!session && (
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        )}
        {session && (
          <>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="verse/[surahId]"
              options={{
                headerShown: true,
                headerStyle: { backgroundColor: colors.surface },
                headerTintColor: colors.primary,
                headerTitleStyle: { fontWeight: '600' },
              }}
            />
            <Stack.Screen
              name="reflect"
              options={{
                presentation: 'modal',
                headerShown: true,
                headerStyle: { backgroundColor: colors.surface },
                headerTintColor: colors.primary,
                title: 'Reflect',
              }}
            />
          </>
        )}
      </Stack>
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootLayoutInner />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
