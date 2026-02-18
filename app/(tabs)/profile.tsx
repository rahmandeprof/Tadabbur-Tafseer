/**
 * Profile Screen — User stats, settings, dark mode, notifications, sign out
 */

import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '@/src/theme';
import { useAuthStore } from '@/src/stores/authStore';
import { useReflectionStore } from '@/src/stores/reflectionStore';
import { getNotificationSettings, toggleNotifications, type NotificationSettings } from '@/src/services/notificationService';

export default function ProfileScreen() {
    const router = useRouter();
    const { colors, isDark, toggleTheme } = useTheme();
    const { user, profile, signOut, updateProfile } = useAuthStore();
    const { reflections } = useReflectionStore();
    const [notificationsEnabled, setNotificationsEnabled] = useState(false);

    useEffect(() => {
        getNotificationSettings().then((s) => setNotificationsEnabled(s.enabled));
    }, []);

    const stats = {
        reflections: reflections.length,
        themes: [...new Set(reflections.flatMap((r) => r.tags))].length,
        streak: 3,
    };

    const handleSignOut = () => {
        Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Sign Out', style: 'destructive', onPress: () => signOut() },
        ]);
    };

    const handlePrivacyToggle = async (isPublic: boolean) => {
        await updateProfile({ privacyMode: isPublic ? 'public' : 'private' });
    };

    const handleNotificationToggle = async () => {
        const newEnabled = await toggleNotifications();
        setNotificationsEnabled(newEnabled);
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={[styles.avatarCircle, { backgroundColor: colors.primaryFaded }]}>
                        <Text style={[styles.avatarText, { color: colors.primary }]}>
                            {(profile?.displayName?.[0] || user?.email?.[0] || 'U').toUpperCase()}
                        </Text>
                    </View>
                    <Text style={[styles.displayName, { color: colors.textPrimary }]}>
                        {profile?.displayName || 'Anonymous'}
                    </Text>
                    <Text style={[styles.email, { color: colors.textMuted }]}>{user?.email}</Text>
                </View>

                {/* Stats */}
                <View style={[styles.statsRow, { backgroundColor: colors.surface }, Shadows.sm]}>
                    {[
                        { label: 'Reflections', value: stats.reflections },
                        { label: 'Themes', value: stats.themes },
                        { label: 'Day Streak', value: `${stats.streak} 🔥` },
                    ].map((stat, i) => (
                        <View key={stat.label} style={[styles.statItem, i < 2 && { borderRightWidth: 1, borderRightColor: colors.divider }]}>
                            <Text style={[styles.statValue, { color: colors.textPrimary }]}>{stat.value}</Text>
                            <Text style={[styles.statLabel, { color: colors.textMuted }]}>{stat.label}</Text>
                        </View>
                    ))}
                </View>

                {/* Settings */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>SETTINGS</Text>
                    <View style={[styles.settingCard, { backgroundColor: colors.surface }, Shadows.sm]}>
                        <View style={styles.settingRow}>
                            <View style={styles.settingLeft}>
                                <Ionicons name="moon-outline" size={20} color={colors.primary} />
                                <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>Dark Mode</Text>
                            </View>
                            <Switch
                                value={isDark}
                                onValueChange={toggleTheme}
                                trackColor={{ false: colors.border, true: colors.primaryLight }}
                                thumbColor={isDark ? colors.primary : '#f4f3f4'}
                            />
                        </View>

                        <View style={[styles.settingDivider, { backgroundColor: colors.divider }]} />

                        <View style={styles.settingRow}>
                            <View style={styles.settingLeft}>
                                <Ionicons name="notifications-outline" size={20} color={colors.primary} />
                                <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>Daily Reminder</Text>
                            </View>
                            <Switch
                                value={notificationsEnabled}
                                onValueChange={handleNotificationToggle}
                                trackColor={{ false: colors.border, true: colors.primaryLight }}
                                thumbColor={notificationsEnabled ? colors.primary : '#f4f3f4'}
                            />
                        </View>

                        <View style={[styles.settingDivider, { backgroundColor: colors.divider }]} />

                        <View style={styles.settingRow}>
                            <View style={styles.settingLeft}>
                                <Ionicons name="eye-outline" size={20} color={colors.primary} />
                                <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>Public Profile</Text>
                            </View>
                            <Switch
                                value={profile?.privacyMode === 'public'}
                                onValueChange={handlePrivacyToggle}
                                trackColor={{ false: colors.border, true: colors.primaryLight }}
                                thumbColor={profile?.privacyMode === 'public' ? colors.primary : '#f4f3f4'}
                            />
                        </View>
                    </View>
                </View>

                {/* Quick Links */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>QUICK ACCESS</Text>
                    <View style={[styles.settingCard, { backgroundColor: colors.surface }, Shadows.sm]}>
                        {[
                            { icon: 'journal-outline' as const, label: 'My Reflections', route: '/(tabs)/reflections' },
                            { icon: 'bookmark-outline' as const, label: 'Bookmarks', route: '/(tabs)/quran' },
                            { icon: 'compass-outline' as const, label: 'Explore Themes', route: '/(tabs)/explore' },
                        ].map((item, i, arr) => (
                            <View key={item.label}>
                                <TouchableOpacity
                                    style={styles.linkRow}
                                    onPress={() => router.push(item.route as any)}
                                >
                                    <View style={styles.settingLeft}>
                                        <Ionicons name={item.icon} size={20} color={colors.primary} />
                                        <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>{item.label}</Text>
                                    </View>
                                    <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                                </TouchableOpacity>
                                {i < arr.length - 1 && <View style={[styles.settingDivider, { backgroundColor: colors.divider }]} />}
                            </View>
                        ))}
                    </View>
                </View>

                {/* Sign Out */}
                <TouchableOpacity style={[styles.signOutBtn, { borderColor: colors.error }]} onPress={handleSignOut}>
                    <Ionicons name="log-out-outline" size={20} color={colors.error} />
                    <Text style={[styles.signOutText, { color: colors.error }]}>Sign Out</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },
    header: { alignItems: 'center', marginBottom: Spacing.xl },
    avatarCircle: {
        width: 80, height: 80, borderRadius: 40,
        justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md,
    },
    avatarText: { fontSize: 32, fontWeight: '700' },
    displayName: { ...Typography.h2 },
    email: { ...Typography.bodySmall, marginTop: Spacing.xs },
    statsRow: {
        flexDirection: 'row', borderRadius: BorderRadius.lg,
        padding: Spacing.lg, marginBottom: Spacing.xl,
    },
    statItem: { flex: 1, alignItems: 'center' },
    statValue: { ...Typography.h2, marginBottom: 2 },
    statLabel: { ...Typography.caption },
    section: { marginBottom: Spacing.xl },
    sectionTitle: { ...Typography.label, marginBottom: Spacing.sm },
    settingCard: { borderRadius: BorderRadius.lg, overflow: 'hidden' },
    settingRow: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    },
    settingLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
    settingLabel: { ...Typography.body },
    settingDivider: { height: 1, marginLeft: Spacing.xxxl },
    linkRow: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: Spacing.lg, paddingVertical: Spacing.lg,
    },
    signOutBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: Spacing.lg, borderRadius: BorderRadius.md,
        borderWidth: 1, gap: Spacing.sm, marginTop: Spacing.md,
    },
    signOutText: { fontSize: 16, fontWeight: '600' },
});
