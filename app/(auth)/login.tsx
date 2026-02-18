/**
 * Login Screen — Email/password + Google/Apple social login
 */

import { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '@/src/theme';
import { useAuthStore } from '@/src/stores/authStore';

export default function LoginScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const { signInWithEmail, signInWithGoogle, isLoading } = useAuthStore();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert('Missing Fields', 'Please enter your email and password.');
            return;
        }
        const { error } = await signInWithEmail(email.trim().toLowerCase(), password);
        if (error) {
            Alert.alert('Login Failed', error);
        }
    };

    const handleGoogleLogin = async () => {
        const { error } = await signInWithGoogle();
        if (error) Alert.alert('Google Sign In Failed', error);
    };



    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Logo & Branding */}
                    <View style={styles.branding}>
                        <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
                            <Ionicons name="book" size={40} color="#fff" />
                        </View>
                        <Text style={[styles.appName, { color: colors.textPrimary }]}>Qur'an Reflections</Text>
                        <Text style={[styles.tagline, { color: colors.accent }]}>تدبر — Tadabbur</Text>
                        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                            Deepen your connection with the Qur'an through personal reflection
                        </Text>
                    </View>

                    {/* Login Form */}
                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Email</Text>
                            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                <Ionicons name="mail-outline" size={20} color={colors.textMuted} />
                                <TextInput
                                    style={[styles.input, { color: colors.textPrimary }]}
                                    placeholder="your@email.com"
                                    placeholderTextColor={colors.textMuted}
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Password</Text>
                            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                <Ionicons name="lock-closed-outline" size={20} color={colors.textMuted} />
                                <TextInput
                                    style={[styles.input, { color: colors.textPrimary }]}
                                    placeholder="Enter your password"
                                    placeholderTextColor={colors.textMuted}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                />
                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                    <Ionicons
                                        name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                                        size={20}
                                        color={colors.textMuted}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[styles.loginButton, { backgroundColor: colors.primary }, isLoading && styles.loginButtonDisabled]}
                            onPress={handleLogin}
                            disabled={isLoading}
                        >
                            <Text style={styles.loginButtonText}>
                                {isLoading ? 'Signing in…' : 'Sign In'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Divider */}
                    <View style={styles.divider}>
                        <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                        <Text style={[styles.dividerText, { color: colors.textMuted }]}>or continue with</Text>
                        <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                    </View>

                    {/* Social Login Buttons */}
                    <View style={styles.socialRow}>
                        <TouchableOpacity
                            style={[styles.socialBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                            onPress={handleGoogleLogin}
                            disabled={isLoading}
                        >
                            <Ionicons name="logo-google" size={22} color="#DB4437" />
                            <Text style={[styles.socialBtnText, { color: colors.textPrimary }]}>Google</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Register Link */}
                    <View style={styles.footer}>
                        <Text style={[styles.footerText, { color: colors.textSecondary }]}>Don't have an account? </Text>
                        <Link href="/(auth)/register" asChild>
                            <TouchableOpacity>
                                <Text style={[styles.footerLink, { color: colors.primary }]}>Create One</Text>
                            </TouchableOpacity>
                        </Link>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    keyboardView: { flex: 1 },
    scrollContent: { flexGrow: 1, justifyContent: 'center', padding: Spacing.xl },

    branding: { alignItems: 'center', marginBottom: Spacing.xxxl },
    logoCircle: {
        width: 80, height: 80, borderRadius: 40,
        justifyContent: 'center', alignItems: 'center',
        marginBottom: Spacing.lg, ...Shadows.lg,
    },
    appName: { ...Typography.h1 },
    tagline: { fontSize: 18, marginTop: Spacing.xs, fontWeight: '500' },
    subtitle: { ...Typography.body, textAlign: 'center', marginTop: Spacing.md, lineHeight: 22, paddingHorizontal: Spacing.xl },

    form: { marginBottom: Spacing.lg },
    inputGroup: { marginBottom: Spacing.lg },
    inputLabel: { ...Typography.label, marginBottom: Spacing.sm },
    inputContainer: {
        flexDirection: 'row', alignItems: 'center',
        borderRadius: BorderRadius.md, paddingHorizontal: Spacing.lg,
        borderWidth: 1, gap: Spacing.sm,
    },
    input: { flex: 1, paddingVertical: Spacing.lg, fontSize: 16 },

    loginButton: {
        paddingVertical: Spacing.lg, borderRadius: BorderRadius.md,
        alignItems: 'center', marginTop: Spacing.md, ...Shadows.md,
    },
    loginButtonDisabled: { opacity: 0.6 },
    loginButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },

    divider: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.lg, gap: Spacing.md },
    dividerLine: { flex: 1, height: 1 },
    dividerText: { ...Typography.bodySmall },

    socialRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.xl },
    socialBtn: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1, gap: Spacing.sm,
    },
    socialBtnText: { fontSize: 15, fontWeight: '600' },

    footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
    footerText: { ...Typography.body },
    footerLink: { ...Typography.body, fontWeight: '700' },
});
