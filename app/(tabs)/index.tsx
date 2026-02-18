/**
 * Home Dashboard — Daily ayah, reflection prompt, quick actions
 */

import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '@/src/theme';
import { getVersesWithTranslation } from '@/src/services/quranApi';
import { useAuthStore } from '@/src/stores/authStore';
import { useReflectionStore } from '@/src/stores/reflectionStore';
import { useStreakStore } from '@/src/stores/streakStore';
import prompts from '@/src/data/prompts.json';

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { profile } = useAuthStore();
  const { reflections, fetchReflections } = useReflectionStore();
  const { user } = useAuthStore();
  const { currentStreak, longestStreak, loadStreak } = useStreakStore();

  const [dailyAyah, setDailyAyah] = useState<{ arabic: string; translation: string; key: string } | null>(null);
  const [dailyPrompt] = useState(prompts[Math.floor(Math.random() * prompts.length)]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDailyAyah();
    loadStreak();
    if (user) fetchReflections(user.id);
  }, [user]);

  const loadDailyAyah = async () => {
    try {
      const day = new Date().getDate();
      const surahId = ((day * 7) % 114) + 1;
      const { verses } = await getVersesWithTranslation(surahId, 131, 1, 1);
      if (verses.length > 0) {
        const v = verses[0];
        setDailyAyah({
          arabic: v.textUthmani,
          translation: v.translations[0]?.text || '',
          key: v.verseKey,
        });
      }
    } catch { }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadDailyAyah();
    if (user) await fetchReflections(user.id);
    setRefreshing(false);
  }, [user]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {/* Greeting */}
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>
            Assalamu Alaikum{profile?.displayName ? `, ${profile.displayName}` : ''}
          </Text>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Today's Reflection</Text>
        </View>

        {/* Streak Banner */}
        {currentStreak > 0 && (
          <View style={[styles.streakBanner, { backgroundColor: colors.surface }, Shadows.sm]}>
            <View style={styles.streakMain}>
              <Ionicons name="flame" size={28} color={colors.accent} />
              <View>
                <Text style={[styles.streakCount, { color: colors.textPrimary }]}>{currentStreak} day streak</Text>
                <Text style={[styles.streakSub, { color: colors.textMuted }]}>Keep reflecting daily</Text>
              </View>
            </View>
            {longestStreak > currentStreak && (
              <View style={[styles.streakBest, { backgroundColor: colors.primaryFaded }]}>
                <Ionicons name="trophy-outline" size={14} color={colors.primary} />
                <Text style={[styles.streakBestText, { color: colors.primary }]}>Best: {longestStreak}</Text>
              </View>
            )}
          </View>
        )}

        {/* Daily Ayah Card */}
        {dailyAyah && (
          <TouchableOpacity
            style={[styles.ayahCard, { backgroundColor: colors.surface }, Shadows.md]}
            activeOpacity={0.8}
            onPress={() => {
              const surahId = dailyAyah.key.split(':')[0];
              router.push(`/verse/${surahId}` as any);
            }}
          >
            <View style={[styles.ayahCardAccent, { backgroundColor: colors.primary }]} />
            <View style={styles.ayahCardContent}>
              <Text style={[styles.ayahArabic, { color: colors.arabicText }]} numberOfLines={3}>{dailyAyah.arabic}</Text>
              <Text style={[styles.ayahTranslation, { color: colors.textSecondary }]} numberOfLines={3}>{dailyAyah.translation}</Text>
              <Text style={[styles.ayahRef, { color: colors.primary }]}>{dailyAyah.key}</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Daily Prompt */}
        <TouchableOpacity
          style={[styles.promptCard, { backgroundColor: colors.accentFaded }]}
          activeOpacity={0.8}
          onPress={() => {
            if (dailyAyah) {
              router.push({
                pathname: '/reflect',
                params: {
                  verseKey: dailyAyah.key,
                  arabicText: dailyAyah.arabic,
                  translationText: dailyAyah.translation,
                  prompt: dailyPrompt.text,
                },
              });
            }
          }}
        >
          <Ionicons name="bulb-outline" size={24} color={colors.accent} />
          <View style={styles.promptContent}>
            <Text style={[styles.promptLabel, { color: colors.accentDark }]}>DAILY PROMPT</Text>
            <Text style={[styles.promptText, { color: colors.textPrimary }]}>{dailyPrompt.text}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.accent} />
        </TouchableOpacity>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          {[
            { icon: 'book-outline' as const, label: "Browse\nQur'an", route: '/(tabs)/quran' },
            { icon: 'journal-outline' as const, label: 'My\nReflections', route: '/(tabs)/reflections' },
            { icon: 'compass-outline' as const, label: 'Explore\nThemes', route: '/(tabs)/explore' },
            { icon: 'people-outline' as const, label: 'Community\nFeed', route: '/(tabs)/community' },
            { icon: 'git-compare-outline' as const, label: 'Similar\nVerses', route: '/(tabs)/mutashabihat' },
          ].map((action) => (
            <TouchableOpacity
              key={action.route}
              style={[styles.quickActionBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => router.push(action.route as any)}
            >
              <Ionicons name={action.icon} size={24} color={colors.primary} />
              <Text style={[styles.quickActionLabel, { color: colors.textSecondary }]}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Reflections */}
        {reflections.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Recent Reflections</Text>
            {reflections.slice(0, 3).map((r) => (
              <View key={r.id} style={[styles.reflectionCard, { backgroundColor: colors.surface }, Shadows.sm]}>
                <Text style={[styles.reflectionRef, { color: colors.primary }]}>{r.verseKey}</Text>
                <Text style={[styles.reflectionContent, { color: colors.textSecondary }]} numberOfLines={2}>{r.content}</Text>
                <View style={styles.reflectionTags}>
                  {r.tags.slice(0, 3).map((tag) => (
                    <View key={tag} style={[styles.tagBadge, { backgroundColor: colors.primaryFaded }]}>
                      <Text style={[styles.tagText, { color: colors.primary }]}>#{tag}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },

  header: { marginBottom: Spacing.xl },
  greeting: { ...Typography.body, marginBottom: Spacing.xs },
  headerTitle: { ...Typography.h1 },

  ayahCard: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    flexDirection: 'row',
  },
  ayahCardAccent: { width: 4 },
  ayahCardContent: { flex: 1, padding: Spacing.xl },
  ayahArabic: {
    ...Typography.arabicVerseSmall,
    marginBottom: Spacing.md,
  },
  ayahTranslation: { ...Typography.body, fontStyle: 'italic', lineHeight: 22, marginBottom: Spacing.sm },
  ayahRef: { ...Typography.verseRef, textAlign: 'right' },

  promptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xl,
    gap: Spacing.md,
  },
  promptContent: { flex: 1 },
  promptLabel: { ...Typography.label, marginBottom: Spacing.xs },
  promptText: { ...Typography.body, fontStyle: 'italic' },

  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  quickActionBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.xs,
  },
  quickActionLabel: { ...Typography.caption, textAlign: 'center', fontWeight: '600' },

  section: { marginBottom: Spacing.xl },
  sectionTitle: { ...Typography.h3, marginBottom: Spacing.md },
  reflectionCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  reflectionRef: { ...Typography.verseRef, marginBottom: Spacing.xs },
  reflectionContent: { ...Typography.body, lineHeight: 22, marginBottom: Spacing.sm },
  reflectionTags: { flexDirection: 'row', gap: Spacing.xs },
  tagBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  tagText: { ...Typography.tag, fontSize: 10 },

  streakBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  streakMain: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  streakCount: { ...Typography.h3, fontWeight: '700' },
  streakSub: { ...Typography.caption },
  streakBest: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  streakBestText: { ...Typography.caption, fontWeight: '700' },
});
