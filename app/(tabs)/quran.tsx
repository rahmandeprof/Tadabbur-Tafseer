/**
 * Surah List Screen — Browse all 114 surahs
 */

import { useEffect, useState } from 'react';
import {
    View,
    Text,
    FlatList,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '@/src/theme';
import { getAllSurahs, type Surah } from '@/src/services/quranApi';

export default function QuranScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const [surahs, setSurahs] = useState<Surah[]>([]);
    const [filtered, setFiltered] = useState<Surah[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadSurahs();
    }, []);

    const loadSurahs = async () => {
        try {
            const data = await getAllSurahs();
            setSurahs(data);
            setFiltered(data);
        } catch { } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!search.trim()) {
            setFiltered(surahs);
        } else {
            const q = search.toLowerCase();
            setFiltered(
                surahs.filter(
                    (s) =>
                        s.nameSimple.toLowerCase().includes(q) ||
                        s.nameArabic.includes(search) ||
                        s.translatedName.name.toLowerCase().includes(q) ||
                        s.id.toString() === q
                )
            );
        }
    }, [search, surahs]);

    const renderSurah = ({ item }: { item: Surah }) => (
        <TouchableOpacity
            style={[styles.surahCard, { backgroundColor: colors.surface }, Shadows.sm]}
            activeOpacity={0.7}
            onPress={() => router.push(`/verse/${item.id}` as any)}
        >
            <View style={[styles.surahNumber, { backgroundColor: colors.primaryFaded }]}>
                <Text style={[styles.surahNumberText, { color: colors.primary }]}>{item.id}</Text>
            </View>
            <View style={styles.surahInfo}>
                <Text style={[styles.surahName, { color: colors.textPrimary }]}>{item.nameSimple}</Text>
                <Text style={[styles.surahMeta, { color: colors.textMuted }]}>
                    {item.translatedName.name} · {item.versesCount} verses
                </Text>
            </View>
            <View style={styles.surahRight}>
                <Text style={[styles.surahArabic, { color: colors.arabicText }]}>{item.nameArabic}</Text>
                <View style={[
                    styles.revelationBadge,
                    { backgroundColor: item.revelationPlace === 'makkah' ? colors.accentFaded : colors.primaryFaded },
                ]}>
                    <Text style={[
                        styles.revelationText,
                        { color: item.revelationPlace === 'makkah' ? colors.accentDark : colors.primary },
                    ]}>
                        {item.revelationPlace === 'makkah' ? 'Meccan' : 'Medinan'}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.loadingText, { color: colors.textMuted }]}>Loading Surahs…</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>القرآن الكريم</Text>
                <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>The Noble Qur'an</Text>
            </View>

            <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Ionicons name="search" size={18} color={colors.textMuted} />
                <TextInput
                    style={[styles.searchInput, { color: colors.textPrimary }]}
                    placeholder="Search surahs…"
                    placeholderTextColor={colors.textMuted}
                    value={search}
                    onChangeText={setSearch}
                />
            </View>

            <FlatList
                data={filtered}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderSurah}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md },
    loadingText: { ...Typography.body },

    header: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, marginBottom: Spacing.md },
    headerTitle: { ...Typography.arabicSurahName, fontSize: 28, textAlign: 'center' },
    headerSubtitle: { ...Typography.body, textAlign: 'center', marginTop: Spacing.xs },

    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: Spacing.lg,
        paddingHorizontal: Spacing.lg,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        gap: Spacing.sm,
        marginBottom: Spacing.md,
    },
    searchInput: {
        flex: 1,
        paddingVertical: Spacing.md,
        fontSize: 15,
    },

    listContent: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxxl },

    surahCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.lg,
        borderRadius: BorderRadius.md,
        marginBottom: Spacing.sm,
    },
    surahNumber: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    surahNumberText: { fontWeight: '700', fontSize: 14 },
    surahInfo: { flex: 1, marginLeft: Spacing.md },
    surahName: { ...Typography.body, fontWeight: '600' },
    surahMeta: { ...Typography.caption, marginTop: 2 },
    surahRight: { alignItems: 'flex-end' },
    surahArabic: { ...Typography.arabicSurahName, fontSize: 18 },
    revelationBadge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: 1,
        borderRadius: BorderRadius.full,
        marginTop: 4,
    },
    revelationText: { fontSize: 9, fontWeight: '700' },
});
