/**
 * Reflection Editor — Write reflections on verses
 */

import { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '@/src/theme';
import { useAuthStore } from '@/src/stores/authStore';
import { useReflectionStore } from '@/src/stores/reflectionStore';
import { useStreakStore } from '@/src/stores/streakStore';

const AVAILABLE_TAGS = ['patience', 'gratitude', 'family', 'justice', 'prayer', 'ethics', 'faith', 'love', 'mercy', 'guidance'];
const VISIBILITY_OPTIONS = ['private', 'followers', 'public'] as const;

export default function ReflectScreen() {
    const params = useLocalSearchParams<{
        verseKey?: string;
        arabicText?: string;
        translationText?: string;
        prompt?: string;
    }>();
    const router = useRouter();
    const { colors } = useTheme();
    const { user } = useAuthStore();
    const { saveReflection } = useReflectionStore();
    const { recordReflection } = useStreakStore();

    const [content, setContent] = useState('');
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [visibility, setVisibility] = useState<'private' | 'followers' | 'public'>('private');
    const [saving, setSaving] = useState(false);

    const toggleTag = (tag: string) => {
        setSelectedTags((prev) =>
            prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
        );
    };

    const handleSave = async () => {
        if (!content.trim()) {
            Alert.alert('Empty Reflection', 'Please write your reflection before saving.');
            return;
        }
        if (!user) {
            Alert.alert('Not Signed In', 'Please sign in to save reflections.');
            return;
        }
        setSaving(true);
        const [surah, ayah] = (params.verseKey || '1:1').split(':').map(Number);
        await saveReflection({
            userId: user.id,
            surahNumber: surah,
            ayahNumber: ayah,
            verseKey: params.verseKey || '1:1',
            content: content.trim(),
            tags: selectedTags,
            visibility,
            promptUsed: params.prompt || null,
        });
        await recordReflection();
        setSaving(false);
        router.back();
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: colors.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Verse Context */}
                {params.arabicText && (
                    <View style={[styles.verseContext, { backgroundColor: colors.surface, borderLeftColor: colors.primary }]}>
                        <Text style={[styles.verseArabic, { color: colors.arabicText }]} numberOfLines={2}>{params.arabicText}</Text>
                        {params.translationText && (
                            <Text style={[styles.verseTranslation, { color: colors.textSecondary }]} numberOfLines={2}>
                                {params.translationText}
                            </Text>
                        )}
                        <Text style={[styles.verseRef, { color: colors.primary }]}>{params.verseKey}</Text>
                    </View>
                )}

                {/* Prompt */}
                {params.prompt && (
                    <View style={[styles.promptCard, { backgroundColor: colors.accentFaded }]}>
                        <Ionicons name="bulb" size={16} color={colors.accent} />
                        <Text style={[styles.promptText, { color: colors.textPrimary }]}>{params.prompt}</Text>
                    </View>
                )}

                {/* Reflection Input */}
                <TextInput
                    style={[styles.textArea, { color: colors.textPrimary, backgroundColor: colors.surface, borderColor: colors.border }]}
                    placeholder="Write your reflection here… What does this verse mean to you?"
                    placeholderTextColor={colors.textMuted}
                    value={content}
                    onChangeText={setContent}
                    multiline
                    textAlignVertical="top"
                />

                {/* Tags */}
                <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Tags</Text>
                <View style={styles.tagsRow}>
                    {AVAILABLE_TAGS.map((tag) => (
                        <TouchableOpacity
                            key={tag}
                            style={[
                                styles.tagChip,
                                { borderColor: colors.border },
                                selectedTags.includes(tag) && { backgroundColor: colors.primaryFaded, borderColor: colors.primary },
                            ]}
                            onPress={() => toggleTag(tag)}
                        >
                            <Text style={[styles.tagChipText, { color: colors.textSecondary }, selectedTags.includes(tag) && { color: colors.primary }]}>
                                #{tag}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Visibility */}
                <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Visibility</Text>
                <View style={styles.visibilityRow}>
                    {VISIBILITY_OPTIONS.map((v) => (
                        <TouchableOpacity
                            key={v}
                            style={[
                                styles.visibilityBtn,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                                visibility === v && { backgroundColor: colors.primaryFaded, borderColor: colors.primary },
                            ]}
                            onPress={() => setVisibility(v)}
                        >
                            <Ionicons
                                name={v === 'private' ? 'lock-closed' : v === 'followers' ? 'people' : 'globe'}
                                size={16}
                                color={visibility === v ? colors.primary : colors.textMuted}
                            />
                            <Text style={[styles.visibilityText, { color: colors.textSecondary }, visibility === v && { color: colors.primary }]}>
                                {v.charAt(0).toUpperCase() + v.slice(1)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Save Button */}
                <TouchableOpacity
                    style={[styles.saveBtn, { backgroundColor: colors.primary }, saving && styles.saveBtnDisabled]}
                    onPress={handleSave}
                    disabled={saving}
                >
                    <Ionicons name="checkmark-circle" size={20} color="#fff" />
                    <Text style={styles.saveBtnText}>{saving ? 'Saving…' : 'Save Reflection'}</Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },

    verseContext: {
        padding: Spacing.lg, borderRadius: BorderRadius.md,
        borderLeftWidth: 4, marginBottom: Spacing.lg,
    },
    verseArabic: { ...Typography.arabicVerseSmall, marginBottom: Spacing.sm },
    verseTranslation: { ...Typography.body, fontStyle: 'italic', lineHeight: 22, marginBottom: Spacing.xs },
    verseRef: { ...Typography.verseRef, textAlign: 'right' },

    promptCard: {
        flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm,
        padding: Spacing.lg, borderRadius: BorderRadius.md, marginBottom: Spacing.lg,
    },
    promptText: { ...Typography.body, flex: 1, fontStyle: 'italic' },

    textArea: {
        minHeight: 180, borderRadius: BorderRadius.md, borderWidth: 1,
        padding: Spacing.lg, fontSize: 16, lineHeight: 26, marginBottom: Spacing.lg,
    },

    sectionLabel: { ...Typography.label, marginBottom: Spacing.sm },
    tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.xl },
    tagChip: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1 },
    tagChipText: { ...Typography.bodySmall, fontWeight: '600' },

    visibilityRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.xl },
    visibilityBtn: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        gap: Spacing.xs, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1,
    },
    visibilityText: { ...Typography.bodySmall, fontWeight: '600' },

    saveBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: Spacing.lg, borderRadius: BorderRadius.md, gap: Spacing.sm,
        ...Shadows.md,
    },
    saveBtnDisabled: { opacity: 0.6 },
    saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
