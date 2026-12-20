import { useAppColors } from '@/components/useAppColors';
import { useQuery } from '@tanstack/react-query';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { apiRequest } from '@/src/api/client';
import { FONTS } from '@/constants/theme';
import { Card, Empty, Loading, Page } from '@/components/FeatureUI';
type Notification = { id: string; title: string; body: string; created_at: string; notification_reads?: { user_id: string }[] };
export default function NotificationsScreen() {
  const colors = useAppColors();
  const query = useQuery({ queryKey: ['notifications'], queryFn: async () => (await apiRequest<{ notifications: Notification[] }>('/notifications')).notifications });
  useFocusEffect(useCallback(() => { void query.refetch(); }, [query.refetch]));
  const markRead = async (item: Notification) => { try { await apiRequest(`/notifications/${item.id}/read`, { method: 'POST' }); await query.refetch(); } catch (e) { Alert.alert('Could not mark as read', e instanceof Error ? e.message : 'Please try again.'); } };
  if (query.isLoading && !query.data) return <Loading />;
  return <Page eyebrow="CAMPUS UPDATES" title="Notifications"><FlatList data={query.data || []} keyExtractor={(item) => item.id} contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }} refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} />} renderItem={({ item }) => { const read = !!item.notification_reads?.length; return <Card onPress={() => !read && void markRead(item)}><View style={{ flexDirection: 'row', gap: 9, alignItems: 'flex-start' }}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: read ? colors.border : colors.yellow, marginTop: 6 }} /><View style={{ flex: 1 }}><Text style={{ color: colors.navy, fontFamily: FONTS.display, fontSize: 16 }}>{item.title}</Text><Text style={{ color: colors.textSoft, fontFamily: FONTS.body, fontSize: 14, lineHeight: 20, marginTop: 5 }}>{item.body}</Text><Text style={{ color: colors.textSoft, fontFamily: FONTS.body, fontSize: 11, marginTop: 9 }}>{new Date(item.created_at).toLocaleString()}</Text>{!read ? <Text style={{ color: colors.navy, fontFamily: FONTS.bodyMedium, fontSize: 12, marginTop: 8 }}>Tap to mark as read</Text> : null}</View></View></Card>; }} ListEmptyComponent={<Empty title="You’re all caught up" detail="Campus announcements and updates will appear here." />} /></Page>;
}
