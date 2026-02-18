/**
 * Explore Screen — Thematic browsing, prompts, challenges
 */

import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '@/src/theme';
import themes from '@/src/data/themes.json';
import prompts from '@/src/data/prompts.json';

export default function ExploreScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);
  const themePrompts = selectedTheme
    ? prompts.filter((p) => p.theme === selectedTheme)
    : prompts.slice(0, 5);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Explore</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Discover themes and guided reflections
          </Text>
        </View>

        {/* 7-Day Challenge */}
        <TouchableOpacity style={[styles.challengeCard, { backgroundColor: colors.primary }]} activeOpacity={0.8}>
          <View>
            <Text style={styles.challengeTitle}>7-Day Reflection Challenge</Text>
            <Text style={styles.challengeSubtitle}>Deepen your Qur'an connection</Text>
          </View>
          <View style={styles.challengeBadge}>
            <Text style={styles.challengeDay}>Day 1</Text>
          </View>
        </TouchableOpacity>

        {/* Themes Grid */}
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Themes</Text>
        <View style={styles.themesGrid}>
          {themes.map((theme) => (
            <TouchableOpacity
              key={theme.id}
              style={[
                styles.themeCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
                selectedTheme === theme.id && { borderColor: theme.color, backgroundColor: theme.color + '15' },
              ]}
              onPress={() => setSelectedTheme(selectedTheme === theme.id ? null : theme.id)}
            >
              <Text style={styles.themeIcon}>{theme.icon}</Text>
              <Text style={[styles.themeName, { color: colors.textPrimary }]}>{theme.name}</Text>
              <Text style={[styles.themeArabic, { color: colors.textMuted }]}>{theme.nameArabic}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Prompts */}
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          {selectedTheme ? `${themes.find((t) => t.id === selectedTheme)?.name} Prompts` : 'Featured Prompts'}
        </Text>
        {themePrompts.map((prompt, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.promptCard, { backgroundColor: colors.surface }, Shadows.sm]}
            activeOpacity={0.7}
            onPress={() => router.push({ pathname: '/reflect', params: { verseKey: '1:1', arabicText: '', prompt: prompt.text } })}
          >
            <Ionicons name="bulb-outline" size={18} color={colors.accent} />
            <Text style={[styles.promptText, { color: colors.textPrimary }]}>{prompt.text}</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },
  header: { marginBottom: Spacing.xl },
  headerTitle: { ...Typography.h1 },
  headerSubtitle: { ...Typography.body, marginTop: Spacing.xs },
  challengeCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderRadius: BorderRadius.lg, padding: Spacing.xl, marginBottom: Spacing.xl,
  },
  challengeTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  challengeSubtitle: { color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  challengeBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full },
  challengeDay: { color: '#fff', fontWeight: '700' },
  sectionTitle: { ...Typography.h3, marginBottom: Spacing.md },
  themesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.xl },
  themeCard: {
    width: '30%', flexGrow: 1, alignItems: 'center',
    paddingVertical: Spacing.lg, borderRadius: BorderRadius.md, borderWidth: 1,
  },
  themeIcon: { fontSize: 24, marginBottom: Spacing.xs },
  themeName: { ...Typography.bodySmall, fontWeight: '600' },
  themeArabic: { ...Typography.caption, marginTop: 2 },
  promptCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    padding: Spacing.lg, borderRadius: BorderRadius.md, marginBottom: Spacing.sm,
  },
  promptText: { ...Typography.body, flex: 1, fontStyle: 'italic' },
});
