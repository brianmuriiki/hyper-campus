import { useAppColors } from '@/components/useAppColors';
import { useQuery } from '@tanstack/react-query';
import { Redirect, router } from 'expo-router';
import { FlatList, Pressable, Text } from 'react-native';
import { apiRequest } from '@/src/api/client';
import { useAuthStore } from '@/src/store/auth';
import { FONTS } from '@/constants/theme';
import { Card, Loading, Page } from '@/components/FeatureUI';
type LogEntry = { id: string; action: string; reason?: string; created_at: string; actor_name?: string; target_name?: string };
export default function ModerationLogScreen() {
  const colors = useAppColors();
  const user = useAuthStore((s) => s.user); const query = useQuery({ queryKey: ['moderation-log'], queryFn: async () => (await apiRequest<{ log: LogEntry[] }>('/admin/moderation-log')).log, enabled: user?.role === 'admin' });
  if (user?.role !== 'admin') return <Redirect href="/(tabs)" />;
  if (query.isLoading) return <Loading />;
  return <Page eyebrow="ADMINISTRATION" title="Moderation log" right={<Pressable onPress={() => router.back()}><Text style={{ color: colors.navy, fontFamily: FONTS.bodyMedium }}>Back</Text></Pressable>}><FlatList data={query.data || []} keyExtractor={(item) => item.id} renderItem={({ item }) => <Card><Text style={{ color: colors.navy, fontFamily: FONTS.display }}>{item.action.replaceAll('_', ' ')}</Text><Text style={{ color: colors.textSoft, fontFamily: FONTS.body, marginTop: 5 }}>By {item.actor_name || 'System'}{item.target_name ? ` · ${item.target_name}` : ''}</Text>{item.reason ? <Text style={{ color: colors.textSoft, fontFamily: FONTS.body, marginTop: 5 }}>{item.reason}</Text> : null}<Text style={{ color: colors.textSoft, fontFamily: FONTS.body, fontSize: 11, marginTop: 8 }}>{new Date(item.created_at).toLocaleString()}</Text></Card>} ListEmptyComponent={<Text style={{ color: colors.textSoft, fontFamily: FONTS.body }}>No moderation actions recorded.</Text>} /></Page>;
}
