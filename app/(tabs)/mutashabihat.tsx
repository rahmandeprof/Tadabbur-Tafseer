/**
 * Mutashabihat Screen — Browse similar verses (متشابهات)
 * Groups of similar verses for side-by-side comparison with word-level diff highlighting
 */

import { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '@/src/theme';
import {
    getMutashabihatGroups,
    getMutashabihatCategories,
    fetchVersesText,
    getWordDiffs,
    type MutashabihatGroup,
} from '@/src/services/mutashabihatService';

const CATEGORY_LABELS: Record<string, string> = {
    all: 'All',
    cosmology: 'Cosmology',
    guidance: 'Guidance',
    ethics: 'Ethics',
    stories: 'Stories',
    prophethood: 'Prophethood',
    faith: 'Faith',
    charity: 'Charity',
    tawheed: 'Tawheed',
    dunya: 'Dunya',
    mercy: 'Mercy',
    warnings: 'Warnings',
    unity: 'Unity',
    obedience: 'Obedience',
    quran: 'Qur\'an',
    gratitude: 'Gratitude',
    patience: 'Patience',
    judgment: 'Judgment',
    virtue: 'Virtue',
    death: 'Death',
    creation: 'Creation',
    paradise: 'Paradise',
    dhikr: 'Dhikr',
    trials: 'Trials',
    "du'a": 'Du\'a',
    names_of_allah: 'Names of Allah',
};

export default function MutashabihatScreen() {
    const { colors } = useTheme();
    const router = useRouter();

    const [groups, setGroups] = useState<MutashabihatGroup[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [versesTextCache, setVersesTextCache] = useState<Record<string, { arabic: string; translation: string }>>({});
    const [loadingVerses, setLoadingVerses] = useState<number | null>(null);

    useEffect(() => {
        const allGroups = getMutashabihatGroups();
        setGroups(allGroups);
        setCategories(getMutashabihatCategories());
    }, []);

    const filteredGroups = selectedCategory === 'all'
        ? groups
        : groups.filter((g) => g.category === selectedCategory);

    const toggleExpand = useCallback(async (group: MutashabihatGroup) => {
        if (expandedId === group.id) {
            setExpandedId(null);
            return;
        }
        setExpandedId(group.id);

        // Fetch Arabic text if not cached
        const uncachedKeys = group.verses
            .map((v) => v.verseKey)
            .filter((vk) => !versesTextCache[vk]);

        if (uncachedKeys.length > 0) {
            setLoadingVerses(group.id);
            try {
                const newTexts = await fetchVersesText(uncachedKeys);
                setVersesTextCache((prev) => ({ ...prev, ...newTexts }));
            } catch { }
            setLoadingVerses(null);
        }
    }, [expandedId, versesTextCache]);

    const renderDiffText = (text: string, diffIndices: number[]) => {
        const words = text.split(/\s+/);
        return (
            <Text style={[styles.arabicVerse, { color: colors.arabicText }]}>
                {words.map((word, i) => (
                    <Text
                        key={i}
                        style={diffIndices.includes(i) ? { color: colors.error, fontWeight: '800' } : undefined}
                    >
                        {word}{i < words.length - 1 ? ' ' : ''}
                    </Text>
                ))}
            </Text>
        );
    };

    const renderGroup = ({ item }: { item: MutashabihatGroup }) => {
        const isExpanded = expandedId === item.id;
        const isLoading = loadingVerses === item.id;
        const categoryLabel = CATEGORY_LABELS[item.category] || item.category;

        return (
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => toggleExpand(item)}
                style={[styles.groupCard, { backgroundColor: colors.surface }, Shadows.sm]}
            >
                {/* Header */}
                <View style={styles.groupHeader}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.groupTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                        <View style={styles.metaRow}>
                            <Text style={[styles.categoryBadge, { color: colors.primary, backgroundColor: colors.primaryFaded }]}>
                                {categoryLabel}
                            </Text>
                            <Text style={[styles.verseCount, { color: colors.textMuted }]}>
                                {item.verses.length} verses
                            </Text>
                        </View>
                    </View>
                    <Ionicons
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={20}
                        color={colors.textMuted}
                    />
                </View>

                {/* Description */}
                <Text style={[styles.groupDesc, { color: colors.textSecondary }]}>{item.description}</Text>

                {/* Expanded Comparison */}
                {isExpanded && (
                    <View style={[styles.comparisonSection, { borderTopColor: colors.divider }]}>
                        {isLoading ? (
                            <ActivityIndicator color={colors.primary} style={{ marginVertical: Spacing.lg }} />
                        ) : (
                            item.verses.map((verse, vi) => {
                                const cached = versesTextCache[verse.verseKey];
                                const arabicText = cached?.arabic || '';
                                const translationText = cached?.translation || '';

                                // Calculate diff against first verse (reference)
                                const firstCached = versesTextCache[item.verses[0].verseKey];
                                let diffIndices: number[] = [];
                                if (vi > 0 && firstCached?.arabic && arabicText) {
                                    const { diffs2 } = getWordDiffs(firstCached.arabic, arabicText);
                                    diffIndices = diffs2;
                                }

                                return (
                                    <TouchableOpacity
                                        key={verse.verseKey}
                                        style={[
                                            styles.verseBlock,
                                            { borderLeftColor: vi === 0 ? colors.primary : colors.accent },
                                        ]}
                                        onPress={() => {
                                            const [surahId] = verse.verseKey.split(':');
                                            router.push(`/verse/${surahId}` as any);
                                        }}
                                    >
                                        <View style={styles.verseHeader}>
                                            <Text style={[styles.verseRef, { color: colors.primary }]}>
                                                {verse.surah} {verse.verseKey}
                                            </Text>
                                            <Ionicons name="open-outline" size={14} color={colors.textMuted} />
                                        </View>
                                        {arabicText ? (
                                            <>
                                                {vi > 0 && diffIndices.length > 0
                                                    ? renderDiffText(arabicText, diffIndices)
                                                    : <Text style={[styles.arabicVerse, { color: colors.arabicText }]}>{arabicText}</Text>
                                                }
                                                {translationText && (
                                                    <Text style={[styles.translationText, { color: colors.textSecondary }]} numberOfLines={3}>
                                                        {translationText}
                                                    </Text>
                                                )}
                                            </>
                                        ) : (
                                            <Text style={[styles.translationText, { color: colors.textMuted }]}>
                                                Tap to load verse text…
                                            </Text>
                                        )}
                                    </TouchableOpacity>
                                );
                            })
                        )}
                        {!isLoading && (
                            <View style={styles.diffLegend}>
                                <View style={[styles.legendDot, { backgroundColor: colors.error }]} />
                                <Text style={[styles.legendText, { color: colors.textMuted }]}>
                                    Highlighted words differ from the first verse
                                </Text>
                            </View>
                        )}
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            {/* Title */}
            <View style={styles.titleRow}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <View>
                    <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>المتشابهات</Text>
                    <Text style={[styles.screenSubtitle, { color: colors.textSecondary }]}>Similar Verses</Text>
                </View>
            </View>

            {/* Category Filter */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryScroll}
                style={styles.categoryBar}
            >
                <TouchableOpacity
                    style={[
                        styles.categoryChip,
                        { borderColor: colors.border },
                        selectedCategory === 'all' && { backgroundColor: colors.primaryFaded, borderColor: colors.primary },
                    ]}
                    onPress={() => setSelectedCategory('all')}
                >
                    <Text style={[styles.categoryChipText, { color: colors.textSecondary }, selectedCategory === 'all' && { color: colors.primary }]}>
                        All
                    </Text>
                </TouchableOpacity>
                {categories.map((cat) => (
                    <TouchableOpacity
                        key={cat}
                        style={[
                            styles.categoryChip,
                            { borderColor: colors.border },
                            selectedCategory === cat && { backgroundColor: colors.primaryFaded, borderColor: colors.primary },
                        ]}
                        onPress={() => setSelectedCategory(cat)}
                    >
                        <Text style={[styles.categoryChipText, { color: colors.textSecondary }, selectedCategory === cat && { color: colors.primary }]}>
                            {CATEGORY_LABELS[cat] || cat}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Results count */}
            <Text style={[styles.resultCount, { color: colors.textMuted }]}>
                {filteredGroups.length} group{filteredGroups.length !== 1 ? 's' : ''} of similar verses
            </Text>

            {/* Groups List */}
            <FlatList
                data={filteredGroups}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderGroup}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
    },
    backBtn: { padding: Spacing.xs },
    screenTitle: { fontSize: 28, fontFamily: 'System', fontWeight: '700' },
    screenSubtitle: { ...Typography.bodySmall },
    categoryBar: { maxHeight: 48 },
    categoryScroll: { paddingHorizontal: Spacing.lg, gap: Spacing.sm },
    categoryChip: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        borderWidth: 1,
    },
    categoryChipText: { ...Typography.bodySmall, fontWeight: '600' },
    resultCount: { ...Typography.caption, paddingHorizontal: Spacing.lg, marginTop: Spacing.sm, marginBottom: Spacing.xs },
    listContent: { padding: Spacing.lg, paddingTop: Spacing.sm, gap: Spacing.md },

    groupCard: { borderRadius: BorderRadius.lg, padding: Spacing.lg },
    groupHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
    groupTitle: { ...Typography.h3, marginBottom: Spacing.xs },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
    categoryBadge: {
        ...Typography.caption,
        fontWeight: '700',
        paddingHorizontal: Spacing.sm,
        paddingVertical: 2,
        borderRadius: BorderRadius.sm,
        overflow: 'hidden',
    },
    verseCount: { ...Typography.caption },
    groupDesc: { ...Typography.body, marginTop: Spacing.sm, lineHeight: 22 },

    comparisonSection: { marginTop: Spacing.lg, paddingTop: Spacing.md, borderTopWidth: 1 },
    verseBlock: {
        borderLeftWidth: 3,
        paddingLeft: Spacing.md,
        marginBottom: Spacing.lg,
    },
    verseHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Spacing.xs,
    },
    verseRef: { ...Typography.verseRef, fontWeight: '700' },
    arabicVerse: {
        fontSize: 22,
        lineHeight: 40,
        fontFamily: 'System',
        textAlign: 'right',
        writingDirection: 'rtl',
        marginBottom: Spacing.xs,
    },
    translationText: { ...Typography.bodySmall, fontStyle: 'italic', lineHeight: 20 },

    diffLegend: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        paddingTop: Spacing.sm,
    },
    legendDot: { width: 10, height: 10, borderRadius: 5 },
    legendText: { ...Typography.caption },
});
