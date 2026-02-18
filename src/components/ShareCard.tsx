/**
 * ShareCard — Beautiful styled reflection card for sharing as an image
 * Optimized for social media (1080×1350 aspect ratio)
 */

import React, { forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme, Typography, Spacing, BorderRadius } from '@/src/theme';

interface ShareCardProps {
    arabicText: string;
    translationText: string;
    verseKey: string;
    reflectionText: string;
    authorName?: string;
}

export const ShareCard = forwardRef<View, ShareCardProps>(
    ({ arabicText, translationText, verseKey, reflectionText, authorName }, ref) => {
        const { colors } = useTheme();

        return (
            <View ref={ref} style={[styles.card, { backgroundColor: colors.surface }]} collapsable={false}>
                {/* Decorative top strip */}
                <View style={[styles.topStrip, { backgroundColor: colors.primary }]} />

                {/* Content */}
                <View style={styles.content}>
                    {/* Arabic Text */}
                    {arabicText ? (
                        <Text style={[styles.arabic, { color: colors.arabicText }]} numberOfLines={4}>
                            {arabicText}
                        </Text>
                    ) : null}

                    {/* Translation */}
                    {translationText ? (
                        <Text style={[styles.translation, { color: colors.textSecondary }]} numberOfLines={3}>
                            "{translationText}"
                        </Text>
                    ) : null}

                    {/* Verse Reference */}
                    <Text style={[styles.verseRef, { color: colors.primary }]}>{verseKey}</Text>

                    {/* Divider */}
                    <View style={[styles.divider, { backgroundColor: colors.divider }]} />

                    {/* Reflection */}
                    <Text style={[styles.reflectionLabel, { color: colors.textMuted }]}>REFLECTION</Text>
                    <Text style={[styles.reflection, { color: colors.textPrimary }]} numberOfLines={8}>
                        {reflectionText}
                    </Text>

                    {/* Author */}
                    {authorName && (
                        <Text style={[styles.author, { color: colors.textMuted }]}>— {authorName}</Text>
                    )}
                </View>

                {/* Footer branding */}
                <View style={[styles.footer, { backgroundColor: colors.primaryFaded }]}>
                    <Text style={[styles.footerText, { color: colors.primary }]}>
                        Qur'an Reflections · تدبر
                    </Text>
                </View>
            </View>
        );
    }
);

const styles = StyleSheet.create({
    card: {
        width: 360,
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
    },
    topStrip: { height: 6 },
    content: { padding: Spacing.xl },
    arabic: {
        ...Typography.arabicVerseSmall,
        textAlign: 'right',
        marginBottom: Spacing.md,
        lineHeight: 40,
    },
    translation: {
        ...Typography.body,
        fontStyle: 'italic',
        lineHeight: 22,
        marginBottom: Spacing.sm,
    },
    verseRef: {
        ...Typography.verseRef,
        textAlign: 'right',
        marginBottom: Spacing.lg,
    },
    divider: { height: 1, marginBottom: Spacing.lg },
    reflectionLabel: { ...Typography.label, marginBottom: Spacing.xs },
    reflection: {
        ...Typography.body,
        lineHeight: 26,
        marginBottom: Spacing.md,
    },
    author: { ...Typography.bodySmall, fontStyle: 'italic' },
    footer: {
        paddingVertical: Spacing.sm,
        alignItems: 'center',
    },
    footerText: { ...Typography.bodySmall, fontWeight: '600' },
});
