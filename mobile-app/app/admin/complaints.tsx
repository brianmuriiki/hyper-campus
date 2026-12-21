import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { apiRequest } from '@/src/api/client';
import { useAuthStore } from '@/src/store/auth';
import { FONTS } from '@/constants/theme';
import { useAppColors } from '@/components/useAppColors';
import { Card, Loading, Page } from '@/components/FeatureUI';

type Complaint = { id: string; message: string; status: 'open' | 'resolved'; created_at: string; user_name: string; user_email: string; campus?: string | null; course?: string | null };

export default function AdminComplaintsScreen() {
  const colors = useAppColors();
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<'all' | 'open' | 'resolved'>('all');
  const query = useQuery({
    queryKey: ['admin-complaints', filter],
    queryFn: async () => (await apiRequest<{ complaints: Complaint[] }>(`/admin/complaints${filter === 'all' ? '' : `?status=${filter}`}`)).complaints,
    enabled: user?.role === 'admin',
    refetchInterval: 30000,
  });
  if (user?.role !== 'admin') return <Redirect href="/(tabs)" />;
  if (query.isLoading) return <Loading />;

  const setStatus = async (item: Complaint) => {
    const status = item.status === 'open' ? 'resolved' : 'open';
    try {
      await apiRequest(`/admin/complaints/${item.id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      await queryClient.invalidateQueries({ queryKey: ['admin-complaints'] });
    } catch (error) {
      Alert.alert('Could not update complaint', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  return <Page eyebrow="ADMINISTRATION" title="Complaints" right={<Pressable onPress={() => router.back()}><Text style={{ color: colors.navy, fontFamily: FONTS.bodyMedium }}>Back</Text></Pressable>}>
    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
      {(['all', 'open', 'resolved'] as const).map((item) => <Pressable key={item} onPress={() => setFilter(item)} style={{ borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: filter === item ? colors.action : colors.surfaceRaised, borderWidth: 1, borderColor: colors.border }}><Text style={{ color: filter === item ? '#fff' : colors.navy, fontFamily: FONTS.bodyMedium, fontSize: 12 }}>{item === 'all' ? 'All' : item === 'open' ? 'Open' : 'Resolved'}</Text></Pressable>)}
    </View>
    {query.isError ? <Text style={{ color: colors.danger, fontFamily: FONTS.body }}>Could not load complaints: {query.error.message}</Text> : <FlatList data={query.data || []} keyExtractor={(item) => item.id} refreshing={query.isRefetching} onRefresh={() => void query.refetch()} renderItem={({ item }) => <Card><Text style={{ color: colors.navy, fontFamily: FONTS.display, fontSize: 15 }}>{item.user_name}</Text><Text style={{ color: colors.textSoft, fontFamily: FONTS.body, fontSize: 12, marginTop: 3 }}>{item.user_email}{item.campus ? ` · ${item.campus}` : ''}{item.course ? ` · ${item.course}` : ''}</Text><Text style={{ color: colors.navy, fontFamily: FONTS.body, fontSize: 14, lineHeight: 21, marginTop: 12 }}>{item.message}</Text><Text style={{ color: colors.textSoft, fontFamily: FONTS.body, fontSize: 11, marginTop: 10 }}>{new Date(item.created_at).toLocaleString()} · {item.status}</Text><Pressable onPress={() => void setStatus(item)} style={{ alignSelf: 'flex-start', paddingVertical: 9 }}><Text style={{ color: item.status === 'open' ? colors.success : colors.navy, fontFamily: FONTS.bodyMedium }}>{item.status === 'open' ? 'Mark resolved' : 'Reopen complaint'}</Text></Pressable></Card>} ListEmptyComponent={<Text style={{ color: colors.textSoft, fontFamily: FONTS.body }}>No complaints to show.</Text>} />}
  </Page>;
}
