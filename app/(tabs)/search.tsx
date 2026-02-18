/**
 * Search Screen — Full-text search across Qur'an verses and reflections
 */

import { useState, useCallback } from 'react';
import {
    View,
    Text,
    TextInput,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '@/src/theme';
import { searchVerses } from '@/src/services/quranApi';
import { useReflectionStore } from '@/src/stores/reflectionStore';

interface SearchResult {
    type: 'verse' | 'reflection';
    id: string;
    verseKey: string;
    text: string;
    highlight?: string;
}

export default function SearchScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const { reflections } = useReflectionStore();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [tab, setTab] = useState<'all' | 'verses' | 'reflections'>('all');

    const handleSearch = useCallback(async () => {
        if (!query.trim()) return;
        setLoading(true);
        setSearched(true);
        const allResults: SearchResult[] = [];
        try {
            const { results: verseResults } = await searchVerses(query.trim());
            verseResults.forEach((r: any) => {
                allResults.push({
                    type: 'verse',
                    id: `verse_${r.verse_key}`,
                    verseKey: r.verse_key,
                    text: r.text?.replace(/<[^>]*>/g, '') || '',
                    highlight: r.highlighted || '',
                });
            });
        } catch { }
        const q = query.toLowerCase().trim();
        reflections.forEach((r) => {
            if (
                r.content.toLowerCase().includes(q) ||
                r.tags.some((t) => t.toLowerCase().includes(q)) ||
                r.verseKey.includes(q)
            ) {
                allResults.push({ type: 'reflection', id: r.id, verseKey: r.verseKey, text: r.content });
            }
        });
        setResults(allResults);
        setLoading(false);
    }, [query, reflections]);

    const filteredResults = results.filter((r) => {
        if (tab === 'all') return true;
        if (tab === 'verses') return r.type === 'verse';
        return r.type === 'reflection';
    });

    const renderResult = ({ item }: { item: SearchResult }) => (
        <TouchableOpacity
            style={[styles.resultCard, { backgroundColor: colors.surface }, Shadows.sm]}
            activeOpacity={0.7}
            onPress={() => {
                const surahId = item.verseKey.split(':')[0];
                router.push(`/verse/${surahId}` as any);
            }}
        >
            <View style={styles.resultHeader}>
                <View style={[
                    styles.typeBadge,
                    { backgroundColor: item.type === 'verse' ? colors.primaryFaded : colors.accentFaded },
                ]}>
                    <Ionicons
                        name={item.type === 'verse' ? 'book-outline' : 'journal-outline'}
                        size={12}
                        color={item.type === 'verse' ? colors.primary : colors.accent}
                    />
                    <Text style={[styles.typeText, { color: item.type === 'verse' ? colors.primary : colors.accentDark }]}>
                        {item.type === 'verse' ? 'Verse' : 'Reflection'}
                    </Text>
                </View>
                <Text style={[styles.verseRef, { color: colors.primary }]}>{item.verseKey}</Text>
            </View>
            <Text style={[styles.resultText, { color: colors.textSecondary }]} numberOfLines={3}>{item.text}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Search</Text>
            </View>
            <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Ionicons name="search" size={20} color={colors.textMuted} />
                <TextInput
                    style={[styles.searchInput, { color: colors.textPrimary }]}
                    placeholder="Search verses, themes, or reflections…"
                    placeholderTextColor={colors.textMuted}
                    value={query}
                    onChangeText={setQuery}
                    onSubmitEditing={handleSearch}
                    returnKeyType="search"
                    autoCorrect={false}
                />
                {query.length > 0 && (
                    <TouchableOpacity onPress={() => { setQuery(''); setResults([]); setSearched(false); }}>
                        <Ionicons name="close-circle" size={20} color={colors.textMuted} />
                    </TouchableOpacity>
                )}
            </View>
            {searched && (
                <View style={styles.tabs}>
                    {(['all', 'verses', 'reflections'] as const).map((t) => (
                        <TouchableOpacity
                            key={t}
                            style={[styles.tab, { backgroundColor: colors.surface, borderColor: colors.border }, tab === t && { backgroundColor: colors.primary, borderColor: colors.primary }]}
                            onPress={() => setTab(t)}
                        >
                            <Text style={[styles.tabText, { color: colors.textSecondary }, tab === t && { color: '#fff' }]}>
                                {t === 'all' ? 'All' : t === 'verses' ? 'Verses' : 'Reflections'}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={[styles.loadingText, { color: colors.textMuted }]}>Searching…</Text>
                </View>
            ) : !searched ? (
                <View style={styles.emptyState}>
                    <Ionicons name="search-outline" size={64} color={colors.border} />
                    <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Search the Qur'an</Text>
                    <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                        Find verses by keyword, theme, or search your personal reflections.
                    </Text>
                    <View style={styles.suggestions}>
                        <Text style={[styles.suggestionsLabel, { color: colors.textMuted }]}>Try searching for:</Text>
                        {['patience', 'mercy', 'prayer', 'gratitude', 'paradise'].map((s) => (
                            <TouchableOpacity key={s} style={[styles.suggestionChip, { backgroundColor: colors.primaryFaded }]} onPress={() => setQuery(s)}>
                                <Text style={[styles.suggestionText, { color: colors.primary }]}>{s}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            ) : filteredResults.length === 0 ? (
                <View style={styles.emptyState}>
                    <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No results found</Text>
                    <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Try a different search term.</Text>
                </View>
            ) : (
                <FlatList
                    data={filteredResults}
                    keyExtractor={(item) => item.id}
                    renderItem={renderResult}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListHeaderComponent={
                        <Text style={[styles.resultsCount, { color: colors.textMuted }]}>
                            {filteredResults.length} result{filteredResults.length !== 1 ? 's' : ''}
                        </Text>
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md },
    loadingText: { ...Typography.body },
    header: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md },
    headerTitle: { ...Typography.h1 },
    searchBar: {
        flexDirection: 'row', alignItems: 'center', margin: Spacing.lg,
        paddingHorizontal: Spacing.lg, borderRadius: BorderRadius.lg,
        borderWidth: 1, gap: Spacing.sm,
    },
    searchInput: { flex: 1, paddingVertical: Spacing.md, fontSize: 16 },
    tabs: { flexDirection: 'row', paddingHorizontal: Spacing.lg, marginBottom: Spacing.md, gap: Spacing.sm },
    tab: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1 },
    tabText: { ...Typography.bodySmall, fontWeight: '600' },
    listContent: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },
    resultsCount: { ...Typography.bodySmall, marginBottom: Spacing.md },
    resultCard: { borderRadius: BorderRadius.md, padding: Spacing.lg, marginBottom: Spacing.sm },
    resultHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
    typeBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.full },
    typeText: { ...Typography.tag, fontSize: 10 },
    verseRef: { ...Typography.verseRef },
    resultText: { ...Typography.body, lineHeight: 22 },
    emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: Spacing.xxxl, gap: Spacing.md },
    emptyTitle: { ...Typography.h3 },
    emptySubtitle: { ...Typography.body, textAlign: 'center', lineHeight: 22 },
    suggestions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: Spacing.sm, marginTop: Spacing.lg },
    suggestionsLabel: { ...Typography.bodySmall, width: '100%', textAlign: 'center' },
    suggestionChip: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full },
    suggestionText: { ...Typography.bodySmall, fontWeight: '600' },
});
