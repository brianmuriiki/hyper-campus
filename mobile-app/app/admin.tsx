import { useQuery } from '@tanstack/react-query';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { apiRequest } from '@/src/api/client';
import { useAuthStore } from '@/src/store/auth';
import { FONTS } from '@/constants/theme';
import { useAppColors } from '@/components/useAppColors';
import { Card, Loading, Page } from '@/components/FeatureUI';

type Metrics = { total_users: number; total_units: number; total_files: number; files_pending: number; files_processing: number; files_ready: number; files_failed: number; active_chat_users_24h: number; total_rooms: number };
type AdminUser = { id: string; name: string; email: string; role: string; status: string; course?: string; year_of_study?: number };

export default function AdminScreen() {
  const colors = useAppColors();
  const currentUser = useAuthStore((state) => state.user);
  const [search, setSearch] = useState('');
  const [compose, setCompose] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const formInput = { backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.border, borderRadius: 11, padding: 12, marginBottom: 11, color: colors.navy, fontFamily: FONTS.body } as const;

  const metrics = useQuery({ queryKey: ['admin-metrics'], queryFn: async () => (await apiRequest<{ metrics: Metrics }>('/admin/metrics')).metrics, enabled: currentUser?.role === 'admin' });
  const users = useQuery({ queryKey: ['admin-users', search], queryFn: async () => (await apiRequest<{ users: AdminUser[] }>(`/admin/users?search=${encodeURIComponent(search)}`)).users, enabled: currentUser?.role === 'admin' });

  if (currentUser?.role !== 'admin') return <Redirect href="/(tabs)" />;
  if (metrics.isLoading || users.isLoading) return <Loading />;

  const statusAction = (user: AdminUser) => {
    const status = user.status === 'active' ? 'suspended' : 'active';
    Alert.alert(`${status === 'active' ? 'Reinstate' : 'Suspend'} account?`, `${user.name} will ${status === 'active' ? 'be able to use' : 'lose access to'} Hyper Campus.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: status === 'active' ? 'Reinstate' : 'Suspend', onPress: () => { void apiRequest(`/admin/users/${user.id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }).then(() => users.refetch()).catch((error) => Alert.alert('Could not update account', error instanceof Error ? error.message : 'Try again.')); } },
    ]);
  };

  const moderatorAction = (target: AdminUser) => {
    if (target.role !== 'moderator' && (!target.course || !target.year_of_study)) return Alert.alert('Student details required', 'This student needs a course and year before being assigned as a cohort moderator.');
    const demote = target.role === 'moderator';
    Alert.alert(demote ? 'Remove moderator access?' : 'Assign cohort moderator?', demote ? `Remove moderator access from ${target.name}?` : `Assign ${target.name} as moderator for Year ${target.year_of_study} ${target.course}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: demote ? 'Remove' : 'Assign', onPress: () => {
        const request = demote
          ? apiRequest(`/admin/users/${target.id}/moderator`, { method: 'DELETE' })
          : apiRequest(`/admin/users/${target.id}/moderator`, { method: 'PATCH', body: JSON.stringify({ year: target.year_of_study, course: target.course }) });
        void request.then(() => users.refetch()).catch((error) => Alert.alert('Could not update moderator role', error instanceof Error ? error.message : 'Please try again.'));
      } },
    ]);
  };

  const sendNotice = async () => {
    if (!title.trim() || !body.trim()) return Alert.alert('Add announcement details', 'Enter a title and message.');
    setSending(true);
    try {
      await apiRequest('/admin/notifications', { method: 'POST', body: JSON.stringify({ title: title.trim(), body: body.trim(), audience: { type: 'all' } }) });
      setCompose(false); setTitle(''); setBody('');
      Alert.alert('Announcement sent', 'It is now available in student notifications.');
    } catch (error) {
      Alert.alert('Could not send announcement', error instanceof Error ? error.message : 'Please try again.');
    } finally { setSending(false); }
  };

  return <Page eyebrow="ADMINISTRATION" title="Admin tools">
    <FlatList
      data={users.data || []}
      keyExtractor={(user) => user.id}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={{ paddingBottom: 28, flexGrow: 1 }}
      ListHeaderComponent={<View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/admin/moderation')} style={styles.navButton(colors)}><Text numberOfLines={1} style={styles.navText(colors)}>Moderation log</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push('/admin/complaints' as never)} style={styles.navButton(colors)}><Text numberOfLines={1} style={styles.navText(colors)}>Complaints</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => setCompose(true)} style={[styles.navButton(colors), { backgroundColor: colors.yellow, borderColor: colors.yellow }]}><Text numberOfLines={1} style={styles.navText(colors)}>Announcement</Text></Pressable>
        </View>
        <Text style={{ color: colors.navy, fontFamily: FONTS.display, fontSize: 17, marginBottom: 9 }}>Platform overview</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
          {Object.entries(metrics.data || {}).map(([key, value]) => <View key={key} style={{ flexGrow: 1, flexBasis: '43%', minWidth: 118, backgroundColor: colors.surfaceRaised, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 11 }}><Text style={{ color: colors.navy, fontFamily: FONTS.display, fontSize: 20 }}>{value}</Text><Text style={{ color: colors.textSoft, fontFamily: FONTS.body, fontSize: 10, lineHeight: 14 }}>{key.replaceAll('_', ' ')}</Text></View>)}
        </View>
        <Text style={{ color: colors.navy, fontFamily: FONTS.display, fontSize: 17, marginBottom: 9 }}>Manage accounts</Text>
        <TextInput value={search} onChangeText={setSearch} placeholder="Search name, email, or admission number" placeholderTextColor={colors.textSoft} accessibilityLabel="Search accounts" returnKeyType="search" style={{ backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.border, borderRadius: 11, paddingHorizontal: 12, paddingVertical: 12, minHeight: 46, marginBottom: 12, color: colors.navy, fontFamily: FONTS.body }} />
      </View>}
      renderItem={({ item }) => <Card>
        <Text style={{ color: colors.navy, fontFamily: FONTS.display, fontSize: 15, flexShrink: 1 }}>{item.name}</Text>
        <Text selectable style={{ color: colors.textSoft, fontFamily: FONTS.body, fontSize: 12, lineHeight: 17, marginTop: 3, flexShrink: 1 }}>{item.email}</Text>
        <Text style={{ color: colors.textSoft, fontFamily: FONTS.body, fontSize: 12, lineHeight: 17, marginTop: 3 }}>{item.role} · {item.status}{item.course ? ` · ${item.course} Y${item.year_of_study}` : ''}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 4, marginTop: 8 }}>
          <Pressable accessibilityRole="button" onPress={() => statusAction(item)} style={{ minHeight: 40, justifyContent: 'center' }}><Text style={{ color: item.status === 'active' ? colors.danger : colors.success, fontFamily: FONTS.bodyMedium, fontSize: 13 }}>{item.status === 'active' ? 'Suspend account' : 'Reinstate account'}</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => moderatorAction(item)} style={{ minHeight: 40, justifyContent: 'center' }}><Text style={{ color: colors.navy, fontFamily: FONTS.bodyMedium, fontSize: 13 }}>{item.role === 'moderator' ? 'Remove moderator role' : 'Assign cohort moderator'}</Text></Pressable>
        </View>
      </Card>}
      ListEmptyComponent={<Text style={{ color: colors.textSoft, fontFamily: FONTS.body, paddingVertical: 12 }}>{search ? 'No accounts match that search.' : 'No accounts found.'}</Text>}
    />
    {users.isError || metrics.isError ? <Text accessibilityRole="alert" style={{ color: colors.danger, fontFamily: FONTS.body, paddingVertical: 8 }}>{users.error?.message || metrics.error?.message || 'Could not load admin data.'}</Text> : null}
    <Modal transparent visible={compose} animationType="fade" onRequestClose={() => setCompose(false)}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, justifyContent: 'center', padding: 18, backgroundColor: '#0007' }}>
        <View style={{ backgroundColor: colors.surface, borderRadius: 18, padding: 18, width: '100%', maxWidth: 480, maxHeight: '88%', alignSelf: 'center' }}>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 4 }}>
            <Text style={{ color: colors.navy, fontFamily: FONTS.display, fontSize: 20, marginBottom: 12 }}>Campus announcement</Text>
            <TextInput value={title} onChangeText={setTitle} placeholder="Title" placeholderTextColor={colors.textSoft} style={formInput} />
            <TextInput value={body} onChangeText={setBody} multiline placeholder="Write an update for all students" placeholderTextColor={colors.textSoft} style={[formInput, { minHeight: 110, textAlignVertical: 'top' }]} />
            <Pressable accessibilityRole="button" disabled={sending} onPress={() => void sendNotice()} style={{ backgroundColor: colors.action, borderRadius: 11, padding: 13, alignItems: 'center', minHeight: 46, justifyContent: 'center', opacity: sending ? 0.65 : 1 }}><Text style={{ color: '#fff', fontFamily: FONTS.bodyMedium }}>{sending ? 'Sending…' : 'Send to everyone'}</Text></Pressable>
            <Pressable accessibilityRole="button" disabled={sending} onPress={() => setCompose(false)} style={{ alignItems: 'center', padding: 12, minHeight: 44, justifyContent: 'center' }}><Text style={{ color: colors.textSoft }}>Cancel</Text></Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  </Page>;
}

const styles = {
  navButton: (colors: ReturnType<typeof useAppColors>) => ({ flexGrow: 1, flexBasis: '30%' as const, minHeight: 44, justifyContent: 'center' as const, alignItems: 'center' as const, paddingHorizontal: 8, paddingVertical: 9, borderRadius: 11, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceRaised }),
  navText: (colors: ReturnType<typeof useAppColors>) => ({ color: colors.navy, fontFamily: FONTS.bodyMedium, fontSize: 12 }),
};
