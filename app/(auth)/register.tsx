/**
 * Register Screen — Create new account + Google/Apple social login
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

export default function RegisterScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const { signUpWithEmail, signInWithGoogle, isLoading } = useAuthStore();

    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleRegister = async () => {
        if (!displayName.trim() || !email.trim() || !password.trim()) {
            Alert.alert('Missing Fields', 'Please fill in all fields.');
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('Password Mismatch', 'Passwords do not match.');
            return;
        }
        if (password.length < 6) {
            Alert.alert('Weak Password', 'Password must be at least 6 characters.');
            return;
        }
        const { error } = await signUpWithEmail(email.trim().toLowerCase(), password, displayName.trim());
        if (error) {
            Alert.alert('Registration Failed', error);
        } else {
            Alert.alert(
                'Account Created',
                'Please check your email to verify your account, then sign in.',
                [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]
            );
        }
    };

    const handleGoogleLogin = async () => {
        const { error } = await signInWithGoogle();
        if (error) Alert.alert('Google Sign In Failed', error);
    };



    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                    <View style={styles.header}>
                        <Text style={[styles.title, { color: colors.textPrimary }]}>Create Account</Text>
                        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                            Join the community of Qur'an reflectors
                        </Text>
                    </View>

                    {/* Social Buttons */}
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

                    <View style={styles.divider}>
                        <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                        <Text style={[styles.dividerText, { color: colors.textMuted }]}>or register with email</Text>
                        <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                    </View>

                    {/* Form */}
                    <View style={styles.form}>
                        {[
                            { label: 'Display Name', icon: 'person-outline' as const, value: displayName, setter: setDisplayName, placeholder: 'Your name' },
                            { label: 'Email', icon: 'mail-outline' as const, value: email, setter: setEmail, placeholder: 'your@email.com', keyboardType: 'email-address' as const },
                        ].map((field) => (
                            <View key={field.label} style={styles.inputGroup}>
                                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>{field.label}</Text>
                                <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                    <Ionicons name={field.icon} size={20} color={colors.textMuted} />
                                    <TextInput
                                        style={[styles.input, { color: colors.textPrimary }]}
                                        placeholder={field.placeholder}
                                        placeholderTextColor={colors.textMuted}
                                        value={field.value}
                                        onChangeText={field.setter}
                                        keyboardType={field.keyboardType}
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                    />
                                </View>
                            </View>
                        ))}

                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Password</Text>
                            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                <Ionicons name="lock-closed-outline" size={20} color={colors.textMuted} />
                                <TextInput
                                    style={[styles.input, { color: colors.textPrimary }]}
                                    placeholder="Min. 6 characters"
                                    placeholderTextColor={colors.textMuted}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                />
                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                    <Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.textMuted} />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Confirm Password</Text>
                            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                <Ionicons name="lock-closed-outline" size={20} color={colors.textMuted} />
                                <TextInput
                                    style={[styles.input, { color: colors.textPrimary }]}
                                    placeholder="Re-enter your password"
                                    placeholderTextColor={colors.textMuted}
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[styles.registerButton, { backgroundColor: colors.primary }, isLoading && styles.registerButtonDisabled]}
                            onPress={handleRegister}
                            disabled={isLoading}
                        >
                            <Text style={styles.registerButtonText}>
                                {isLoading ? 'Creating Account…' : 'Create Account'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.footer}>
                        <Text style={[styles.footerText, { color: colors.textSecondary }]}>Already have an account? </Text>
                        <Link href="/(auth)/login" asChild>
                            <TouchableOpacity>
                                <Text style={[styles.footerLink, { color: colors.primary }]}>Sign In</Text>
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
    header: { alignItems: 'center', marginBottom: Spacing.xl },
    title: { ...Typography.h1 },
    subtitle: { ...Typography.body, textAlign: 'center', marginTop: Spacing.sm },

    socialRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },
    socialBtn: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1, gap: Spacing.sm,
    },
    socialBtnText: { fontSize: 15, fontWeight: '600' },

    divider: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.lg, gap: Spacing.md },
    dividerLine: { flex: 1, height: 1 },
    dividerText: { ...Typography.bodySmall },

    form: { marginBottom: Spacing.xl },
    inputGroup: { marginBottom: Spacing.lg },
    inputLabel: { ...Typography.label, marginBottom: Spacing.sm },
    inputContainer: {
        flexDirection: 'row', alignItems: 'center',
        borderRadius: BorderRadius.md, paddingHorizontal: Spacing.lg, borderWidth: 1, gap: Spacing.sm,
    },
    input: { flex: 1, paddingVertical: Spacing.lg, fontSize: 16 },
    registerButton: {
        paddingVertical: Spacing.lg, borderRadius: BorderRadius.md,
        alignItems: 'center', marginTop: Spacing.md, ...Shadows.md,
    },
    registerButtonDisabled: { opacity: 0.6 },
    registerButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
    footerText: { ...Typography.body },
    footerLink: { ...Typography.body, fontWeight: '700' },
});
