/**
 * Onboarding — 4-slide welcome flow
 */

import { useState, useRef } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    type ViewToken,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

import { useTheme, Typography, Spacing, BorderRadius } from '@/src/theme';

const { width } = Dimensions.get('window');

const slides = [
    { id: '1', icon: 'book' as const, title: 'Read & Ponder', description: "Browse the Qur'an with beautiful Arabic text, translations in 200+ languages, and detailed tafseer.", color: '#0A6B5C' },
    { id: '2', icon: 'pencil' as const, title: 'Reflect & Journal', description: 'Write personal reflections on verses. Guided prompts help deepen your tadabbur practice.', color: '#C5922A' },
    { id: '3', icon: 'people' as const, title: 'Share & Connect', description: "Share your insights with the community. Read and engage with others' reflections.", color: '#2E7D32' },
    { id: '4', icon: 'compass' as const, title: 'Explore Themes', description: "Discover Qur'anic themes like patience, gratitude, and justice. Start daily reflection challenges.", color: '#1565C0' },
];

export default function OnboardingScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const [activeIndex, setActiveIndex] = useState(0);
    const flatListRef = useRef<FlatList>(null);

    const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
        if (viewableItems.length > 0 && viewableItems[0].index != null) {
            setActiveIndex(viewableItems[0].index);
        }
    }).current;

    const completeOnboarding = async () => {
        await AsyncStorage.setItem('onboarding_complete', 'true');
        router.replace('/(auth)/login');
    };

    const handleNext = () => {
        if (activeIndex < slides.length - 1) {
            flatListRef.current?.scrollToIndex({ index: activeIndex + 1 });
        } else {
            completeOnboarding();
        }
    };

    const renderSlide = ({ item }: { item: typeof slides[0] }) => (
        <View style={[styles.slide, { width }]}>
            <View style={[styles.iconCircle, { backgroundColor: item.color + '20' }]}>
                <Ionicons name={item.icon} size={64} color={item.color} />
            </View>
            <Text style={[styles.slideTitle, { color: colors.textPrimary }]}>{item.title}</Text>
            <Text style={[styles.slideDesc, { color: colors.textSecondary }]}>{item.description}</Text>
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                {activeIndex < slides.length - 1 && (
                    <TouchableOpacity onPress={completeOnboarding}>
                        <Text style={[styles.skipText, { color: colors.textMuted }]}>Skip</Text>
                    </TouchableOpacity>
                )}
            </View>
            <FlatList
                ref={flatListRef}
                data={slides}
                keyExtractor={(item) => item.id}
                renderItem={renderSlide}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
            />
            {/* Dots */}
            <View style={styles.dots}>
                {slides.map((_, i) => (
                    <View key={i} style={[styles.dot, { backgroundColor: colors.border }, i === activeIndex && { backgroundColor: colors.primary, width: 24 }]} />
                ))}
            </View>
            <View style={styles.footer}>
                <TouchableOpacity style={[styles.nextBtn, { backgroundColor: colors.primary }]} onPress={handleNext}>
                    <Text style={styles.nextBtnText}>
                        {activeIndex === slides.length - 1 ? 'Get Started' : 'Next'}
                    </Text>
                    <Ionicons name="arrow-forward" size={20} color="#fff" />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { alignItems: 'flex-end', paddingHorizontal: Spacing.lg, paddingTop: Spacing.md },
    skipText: { ...Typography.body, fontWeight: '600' },
    slide: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: Spacing.xxxl },
    iconCircle: { width: 140, height: 140, borderRadius: 70, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.xl },
    slideTitle: { ...Typography.h1, textAlign: 'center', marginBottom: Spacing.md },
    slideDesc: { ...Typography.body, textAlign: 'center', lineHeight: 24, paddingHorizontal: Spacing.lg },
    dots: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.sm, marginBottom: Spacing.xl },
    dot: { width: 8, height: 8, borderRadius: 4 },
    footer: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xl },
    nextBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: Spacing.lg, borderRadius: BorderRadius.md, gap: Spacing.sm,
    },
    nextBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
