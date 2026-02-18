/**
 * Reflections List — Personal journal entries
 */

import { useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '@/src/theme';
import { useAuthStore } from '@/src/stores/authStore';
import { useReflectionStore, type Reflection } from '@/src/stores/reflectionStore';

export default function ReflectionsScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const { user } = useAuthStore();
    const { reflections, fetchReflections, isLoading } = useReflectionStore();

    useEffect(() => { if (user) fetchReflections(user.id); }, [user]);

    const renderReflection = ({ item }: { item: Reflection }) => (
        <TouchableOpacity
            style={[styles.card, { backgroundColor: colors.surface }, Shadows.sm]}
            activeOpacity={0.7}
        >
            <View style={styles.cardHeader}>
                <Text style={[styles.verseRef, { color: colors.primary }]}>{item.verseKey}</Text>
                <Text style={[styles.date, { color: colors.textMuted }]}>
                    {new Date(item.createdAt).toLocaleDateString()}
                </Text>
            </View>
            <Text style={[styles.content, { color: colors.textPrimary }]} numberOfLines={4}>{item.content}</Text>
            {item.tags.length > 0 && (
                <View style={styles.tags}>
                    {item.tags.map((tag) => (
                        <View key={tag} style={[styles.tagBadge, { backgroundColor: colors.primaryFaded }]}>
                            <Text style={[styles.tagText, { color: colors.primary }]}>#{tag}</Text>
                        </View>
                    ))}
                </View>
            )}
            <View style={styles.cardFooter}>
                <View style={[styles.visibilityBadge, { backgroundColor: colors.accentFaded }]}>
                    <Ionicons
                        name={item.visibility === 'private' ? 'lock-closed' : item.visibility === 'followers' ? 'people' : 'globe'}
                        size={10}
                        color={colors.accentDark}
                    />
                    <Text style={[styles.visibilityText, { color: colors.accentDark }]}>{item.visibility}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>My Reflections</Text>
                <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
                    {reflections.length} reflection{reflections.length !== 1 ? 's' : ''}
                </Text>
            </View>
            {reflections.length === 0 ? (
                <View style={styles.empty}>
                    <Ionicons name="journal-outline" size={64} color={colors.border} />
                    <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No reflections yet</Text>
                    <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                        Open a verse and tap "Reflect" to start your tadabbur journey.
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={reflections}
                    keyExtractor={(item) => item.id}
                    renderItem={renderReflection}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, marginBottom: Spacing.md },
    headerTitle: { ...Typography.h1 },
    headerSubtitle: { ...Typography.body, marginTop: Spacing.xs },
    listContent: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxxl },
    card: { borderRadius: BorderRadius.md, padding: Spacing.lg, marginBottom: Spacing.sm },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
    verseRef: { ...Typography.verseRef },
    date: { ...Typography.caption },
    content: { ...Typography.body, lineHeight: 24, marginBottom: Spacing.sm },
    tags: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs, marginBottom: Spacing.sm },
    tagBadge: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.full },
    tagText: { ...Typography.tag, fontSize: 10 },
    cardFooter: { flexDirection: 'row' },
    visibilityBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.full },
    visibilityText: { fontSize: 9, fontWeight: '600' },
    empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md, paddingHorizontal: Spacing.xxxl },
    emptyTitle: { ...Typography.h3 },
    emptySubtitle: { ...Typography.body, textAlign: 'center', lineHeight: 22 },
});
