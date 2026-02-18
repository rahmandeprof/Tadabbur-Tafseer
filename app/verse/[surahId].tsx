/**
 * Verse Display Screen — Arabic text, translation, tafseer, bookmarks
 */

import { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Modal,
    ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '@/src/theme';
import {
    getVersesWithTranslation,
    getAvailableTranslations,
    type VerseWithTranslation,
} from '@/src/services/quranApi';
import { getTafseerForVerse } from '@/src/services/tafseerApi';
import { useBookmarkStore } from '@/src/stores/bookmarkStore';
import { useAuthStore } from '@/src/stores/authStore';

export default function VerseScreen() {
    const { surahId } = useLocalSearchParams<{ surahId: string }>();
    const router = useRouter();
    const { colors } = useTheme();
    const { user } = useAuthStore();
    const { bookmarks, toggleBookmark, fetchBookmarks } = useBookmarkStore();

    const [verses, setVerses] = useState<VerseWithTranslation[]>([]);
    const [loading, setLoading] = useState(true);
    const [translationId, setTranslationId] = useState(131); // Sahih International
    const [translations, setTranslations] = useState<{ id: number; name: string }[]>([]);
    const [showTransPicker, setShowTransPicker] = useState(false);
    const [tafseerModal, setTafseerModal] = useState<{ visible: boolean; text: string; loading: boolean }>({
        visible: false, text: '', loading: false,
    });

    useEffect(() => {
        if (surahId) {
            loadVerses();
            loadTranslations();
            if (user) fetchBookmarks(user.id);
        }
    }, [surahId, translationId]);

    const loadVerses = async () => {
        setLoading(true);
        try {
            const { verses: data } = await getVersesWithTranslation(Number(surahId), translationId);
            setVerses(data);
        } catch { }
        setLoading(false);
    };

    const loadTranslations = async () => {
        try {
            const data = await getAvailableTranslations();
            setTranslations(data.map((t: any) => ({ id: t.id, name: t.name || t.translated_name?.name || `Translation ${t.id}` })));
        } catch { }
    };

    const openTafseer = async (verseKey: string) => {
        setTafseerModal({ visible: true, text: '', loading: true });
        try {
            const data = await getTafseerForVerse(verseKey);
            setTafseerModal({ visible: true, text: data?.text || 'No tafseer available.', loading: false });
        } catch {
            setTafseerModal({ visible: true, text: 'Failed to load tafseer.', loading: false });
        }
    };

    const isBookmarked = (surah: number, ayah: number) =>
        bookmarks.some((b) => b.surahNumber === surah && b.ayahNumber === ayah);

    const renderVerse = ({ item }: { item: VerseWithTranslation }) => {
        const [surah, ayah] = item.verseKey.split(':').map(Number);
        return (
            <View style={[styles.verseCard, { backgroundColor: colors.surface }, Shadows.sm]}>
                <View style={styles.verseHeader}>
                    <View style={[styles.verseNumber, { backgroundColor: colors.primaryFaded }]}>
                        <Text style={[styles.verseNumberText, { color: colors.primary }]}>{ayah}</Text>
                    </View>
                    <View style={styles.verseActions}>
                        <TouchableOpacity
                            onPress={() => user && toggleBookmark(user.id, item.verseKey)}
                            style={styles.actionIcon}
                        >
                            <Ionicons
                                name={isBookmarked(surah, ayah) ? 'bookmark' : 'bookmark-outline'}
                                size={20}
                                color={isBookmarked(surah, ayah) ? colors.bookmarked : colors.textMuted}
                            />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => openTafseer(item.verseKey)} style={styles.actionIcon}>
                            <Ionicons name="information-circle-outline" size={20} color={colors.textMuted} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() =>
                                router.push({
                                    pathname: '/reflect',
                                    params: {
                                        verseKey: item.verseKey,
                                        arabicText: item.textUthmani,
                                        translationText: item.translations?.[0]?.text || '',
                                    },
                                })
                            }
                            style={styles.actionIcon}
                        >
                            <Ionicons name="pencil-outline" size={18} color={colors.primary} />
                        </TouchableOpacity>
                    </View>
                </View>
                <Text style={[styles.arabicText, { color: colors.arabicText }]}>{item.textUthmani}</Text>
                {item.translations?.[0] && (
                    <Text style={[styles.translationText, { color: colors.textSecondary }]}>
                        {item.translations[0].text.replace(/<[^>]*>/g, '')}
                    </Text>
                )}
            </View>
        );
    };

    if (loading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Translation Selector */}
            <TouchableOpacity
                style={[styles.translationBar, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={() => setShowTransPicker(true)}
            >
                <Ionicons name="language-outline" size={16} color={colors.primary} />
                <Text style={[styles.translationBarText, { color: colors.textSecondary }]} numberOfLines={1}>
                    {translations.find((t) => t.id === translationId)?.name || 'Sahih International'}
                </Text>
                <Ionicons name="chevron-down" size={14} color={colors.textMuted} />
            </TouchableOpacity>

            <FlatList
                data={verses}
                keyExtractor={(v) => v.verseKey}
                renderItem={renderVerse}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />

            {/* Translation Picker Modal */}
            <Modal visible={showTransPicker} transparent animationType="slide">
                <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setShowTransPicker(false)}>
                    <View style={[styles.pickerContainer, { backgroundColor: colors.surface }]}>
                        <Text style={[styles.pickerTitle, { color: colors.textPrimary }]}>Select Translation</Text>
                        <ScrollView style={styles.pickerList}>
                            {translations.slice(0, 20).map((t) => (
                                <TouchableOpacity
                                    key={t.id}
                                    style={[
                                        styles.pickerItem,
                                        { borderBottomColor: colors.divider },
                                        translationId === t.id && { backgroundColor: colors.primaryFaded },
                                    ]}
                                    onPress={() => { setTranslationId(t.id); setShowTransPicker(false); }}
                                >
                                    <Text style={[styles.pickerItemText, { color: colors.textPrimary }]}>{t.name}</Text>
                                    {translationId === t.id && <Ionicons name="checkmark" size={18} color={colors.primary} />}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Tafseer Modal */}
            <Modal visible={tafseerModal.visible} transparent animationType="slide">
                <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setTafseerModal((s) => ({ ...s, visible: false }))}>
                    <View style={[styles.tafseerContainer, { backgroundColor: colors.surface }]}>
                        <Text style={[styles.pickerTitle, { color: colors.textPrimary }]}>Tafseer</Text>
                        {tafseerModal.loading ? (
                            <ActivityIndicator color={colors.primary} style={{ marginTop: Spacing.xl }} />
                        ) : (
                            <ScrollView style={styles.tafseerScroll}>
                                <Text style={[styles.tafseerText, { color: colors.textSecondary }]}>
                                    {tafseerModal.text.replace(/<[^>]*>/g, '')}
                                </Text>
                            </ScrollView>
                        )}
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

    translationBar: {
        flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
        marginHorizontal: Spacing.lg, marginVertical: Spacing.sm,
        paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full, borderWidth: 1,
    },
    translationBarText: { ...Typography.bodySmall, flex: 1 },

    listContent: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },

    verseCard: { borderRadius: BorderRadius.lg, padding: Spacing.xl, marginBottom: Spacing.md },
    verseHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
    verseNumber: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
    verseNumberText: { fontWeight: '700', fontSize: 13 },
    verseActions: { flexDirection: 'row', gap: Spacing.md },
    actionIcon: { padding: Spacing.xs },

    arabicText: { ...Typography.arabicVerse, textAlign: 'right', marginBottom: Spacing.lg, lineHeight: 52 },
    translationText: { ...Typography.body, fontStyle: 'italic', lineHeight: 24 },

    modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
    pickerContainer: { maxHeight: '60%', borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, padding: Spacing.lg },
    pickerTitle: { ...Typography.h3, marginBottom: Spacing.md },
    pickerList: {},
    pickerItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.md, borderBottomWidth: 1 },
    pickerItemText: { ...Typography.body },

    tafseerContainer: { maxHeight: '70%', borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, padding: Spacing.lg },
    tafseerScroll: { marginTop: Spacing.sm },
    tafseerText: { ...Typography.body, lineHeight: 26 },
});
