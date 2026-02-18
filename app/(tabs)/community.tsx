/**
 * Community Feed — Public reflections, likes, comments, report
 */

import { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    TextInput,
    Modal,
    Alert,
    RefreshControl,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '@/src/theme';
import { useCommunityStore, type CommunityReflection } from '@/src/stores/communityStore';
import { useAuthStore } from '@/src/stores/authStore';

export default function CommunityScreen() {
    const { colors } = useTheme();
    const { user } = useAuthStore();
    const {
        feed, isLoading, fetchFeed, toggleLike, addComment, reportReflection,
        comments, fetchComments, isLoadingComments,
    } = useCommunityStore();

    const [sort, setSort] = useState<'recent' | 'popular'>('recent');
    const [commentModal, setCommentModal] = useState<string | null>(null);
    const [newComment, setNewComment] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => { fetchFeed(sort); }, [sort]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchFeed(sort);
        setRefreshing(false);
    }, [sort]);

    const openComments = async (reflectionId: string) => {
        setCommentModal(reflectionId);
        await fetchComments(reflectionId);
    };

    const handleAddComment = async () => {
        if (!newComment.trim() || !commentModal || !user) return;
        await addComment(commentModal, user.id, newComment.trim());
        setNewComment('');
    };

    const handleReport = (reflectionId: string) => {
        Alert.alert('Report Reflection', 'Why are you reporting this?', [
            { text: 'Inappropriate Content', onPress: () => { if (user) reportReflection(reflectionId, user.id, 'inappropriate'); } },
            { text: 'Spam', onPress: () => { if (user) reportReflection(reflectionId, user.id, 'spam'); } },
            { text: 'Harassment', onPress: () => { if (user) reportReflection(reflectionId, user.id, 'harassment'); } },
            { text: 'Cancel', style: 'cancel' },
        ]);
    };

    const renderReflection = ({ item }: { item: CommunityReflection }) => (
        <View style={[styles.card, { backgroundColor: colors.surface }, Shadows.sm]}>
            <View style={styles.cardHeader}>
                <View style={[styles.avatar, { backgroundColor: colors.primaryFaded }]}>
                    <Text style={[styles.avatarText, { color: colors.primary }]}>
                        {(item.userName?.[0] || 'A').toUpperCase()}
                    </Text>
                </View>
                <View style={styles.cardHeaderText}>
                    <Text style={[styles.userName, { color: colors.textPrimary }]}>{item.userName || 'Anonymous'}</Text>
                    <Text style={[styles.cardMeta, { color: colors.textMuted }]}>
                        {item.verseKey} · {new Date(item.createdAt).toLocaleDateString()}
                    </Text>
                </View>
                <TouchableOpacity onPress={() => handleReport(item.id)}>
                    <Ionicons name="ellipsis-horizontal" size={18} color={colors.textMuted} />
                </TouchableOpacity>
            </View>
            <Text style={[styles.cardContent, { color: colors.textPrimary }]}>{item.content}</Text>
            {item.tags.length > 0 && (
                <View style={styles.cardTags}>
                    {item.tags.slice(0, 3).map((tag) => (
                        <View key={tag} style={[styles.tag, { backgroundColor: colors.primaryFaded }]}>
                            <Text style={[styles.tagText, { color: colors.primary }]}>#{tag}</Text>
                        </View>
                    ))}
                </View>
            )}
            <View style={[styles.cardActions, { borderTopColor: colors.divider }]}>
                <TouchableOpacity style={styles.actionBtn} onPress={() => user && toggleLike(item.id, user.id)}>
                    <Ionicons name={item.isLiked ? 'heart' : 'heart-outline'} size={20} color={item.isLiked ? colors.error : colors.textMuted} />
                    <Text style={[styles.actionText, { color: colors.textMuted }]}>{item.likesCount}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} onPress={() => openComments(item.id)}>
                    <Ionicons name="chatbubble-outline" size={18} color={colors.textMuted} />
                    <Text style={[styles.actionText, { color: colors.textMuted }]}>{item.commentsCount}</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Community</Text>
                <View style={styles.sortRow}>
                    {(['recent', 'popular'] as const).map((s) => (
                        <TouchableOpacity
                            key={s}
                            style={[styles.sortBtn, { backgroundColor: colors.surface, borderColor: colors.border }, sort === s && { backgroundColor: colors.primary, borderColor: colors.primary }]}
                            onPress={() => setSort(s)}
                        >
                            <Text style={[styles.sortText, { color: colors.textSecondary }, sort === s && { color: '#fff' }]}>
                                {s === 'recent' ? '🕐 Recent' : '🔥 Popular'}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {isLoading && feed.length === 0 ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : feed.length === 0 ? (
                <View style={styles.emptyState}>
                    <Ionicons name="people-outline" size={64} color={colors.border} />
                    <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No reflections yet</Text>
                    <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Be the first to share!</Text>
                </View>
            ) : (
                <FlatList
                    data={feed}
                    keyExtractor={(item) => item.id}
                    renderItem={renderReflection}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
                />
            )}

            {/* Comments Modal */}
            <Modal visible={commentModal !== null} animationType="slide" transparent>
                <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                    <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Comments</Text>
                            <TouchableOpacity onPress={() => setCommentModal(null)}>
                                <Ionicons name="close" size={24} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>
                        {isLoadingComments ? (
                            <ActivityIndicator color={colors.primary} style={{ marginTop: Spacing.xl }} />
                        ) : (
                            <FlatList
                                data={comments}
                                keyExtractor={(c) => c.id}
                                renderItem={({ item: c }) => (
                                    <View style={[styles.commentItem, { borderBottomColor: colors.divider }]}>
                                        <Text style={[styles.commentUser, { color: colors.textPrimary }]}>{c.userName || 'Anonymous'}</Text>
                                        <Text style={[styles.commentText, { color: colors.textSecondary }]}>{c.content}</Text>
                                    </View>
                                )}
                                ListEmptyComponent={<Text style={[styles.emptySubtitle, { color: colors.textMuted, textAlign: 'center', marginTop: Spacing.xl }]}>No comments yet</Text>}
                                style={styles.commentsList}
                            />
                        )}
                        <View style={[styles.commentInput, { borderTopColor: colors.divider }]}>
                            <TextInput
                                style={[styles.commentTextInput, { color: colors.textPrimary, backgroundColor: colors.background, borderColor: colors.border }]}
                                placeholder="Add a comment…"
                                placeholderTextColor={colors.textMuted}
                                value={newComment}
                                onChangeText={setNewComment}
                            />
                            <TouchableOpacity onPress={handleAddComment} disabled={!newComment.trim()}>
                                <Ionicons name="send" size={24} color={newComment.trim() ? colors.primary : colors.textMuted} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, marginBottom: Spacing.md },
    headerTitle: { ...Typography.h1, marginBottom: Spacing.md },
    sortRow: { flexDirection: 'row', gap: Spacing.sm },
    sortBtn: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1 },
    sortText: { ...Typography.bodySmall, fontWeight: '600' },
    listContent: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxxl },
    card: { borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.md },
    cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
    avatar: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
    avatarText: { fontWeight: '700', fontSize: 14 },
    cardHeaderText: { flex: 1, marginLeft: Spacing.sm },
    userName: { ...Typography.body, fontWeight: '600' },
    cardMeta: { ...Typography.caption },
    cardContent: { ...Typography.body, lineHeight: 24, marginBottom: Spacing.md },
    cardTags: { flexDirection: 'row', gap: Spacing.xs, marginBottom: Spacing.md },
    tag: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.full },
    tagText: { ...Typography.tag, fontSize: 10 },
    cardActions: { flexDirection: 'row', gap: Spacing.xl, paddingTop: Spacing.md, borderTopWidth: 1 },
    actionBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
    actionText: { ...Typography.bodySmall },
    emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md },
    emptyTitle: { ...Typography.h3 },
    emptySubtitle: { ...Typography.body },
    modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
    modalContent: { maxHeight: '70%', borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.lg, borderBottomWidth: 0 },
    modalTitle: { ...Typography.h3 },
    commentsList: { paddingHorizontal: Spacing.lg },
    commentItem: { paddingVertical: Spacing.md, borderBottomWidth: 1 },
    commentUser: { ...Typography.bodySmall, fontWeight: '600', marginBottom: 2 },
    commentText: { ...Typography.body },
    commentInput: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, gap: Spacing.sm, borderTopWidth: 1 },
    commentTextInput: { flex: 1, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1 },
});
