import { useAppColors } from '@/components/useAppColors';
import { useQuery } from '@tanstack/react-query';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, Text } from 'react-native';
import { FONTS } from '@/constants/theme';
import { apiRequest } from '@/src/api/client';
import { Card, Empty, Loading, Page, PrimaryAction } from '@/components/FeatureUI';

type ChatSession = { id: string; title: string; unit_id: string | null; last_active_at: string; pinned: boolean; model: string };
export default function ChatScreen() {
  const colors = useAppColors();
  const [creating, setCreating] = useState(false);
  const query = useQuery({ queryKey: ['chat-sessions'], queryFn: async () => (await apiRequest<{ sessions: ChatSession[] }>('/chat/sessions')).sessions });
  useFocusEffect(useCallback(() => { void query.refetch(); }, [query.refetch]));
  const create = async () => { setCreating(true); try { const { session } = await apiRequest<{ session: ChatSession }>('/chat/sessions', { method: 'POST', body: JSON.stringify({ model: 'openrouter/free' }) }); router.push(`/chat/${session.id}`); } catch (e) { Alert.alert('Could not start chat', e instanceof Error ? e.message : 'Please try again.'); } finally { setCreating(false); } };
  const deleteChat = (item: ChatSession) => Alert.alert('Delete this chat?', `Delete “${item.title}” and all its messages?`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => { void apiRequest(`/chat/sessions/${item.id}`, { method: 'DELETE' }).then(() => query.refetch()).catch((e) => Alert.alert('Could not delete chat', e instanceof Error ? e.message : 'Please try again.')); } },
  ]);
  const manage = (item: ChatSession) => Alert.alert(item.title, 'Manage this conversation', [
    { text: 'Cancel', style: 'cancel' },
    { text: item.pinned ? 'Unpin' : 'Pin', onPress: () => { void apiRequest(`/chat/sessions/${item.id}`, { method: 'PATCH', body: JSON.stringify({ pinned: !item.pinned }) }).then(() => query.refetch()).catch((e) => Alert.alert('Could not update chat', e instanceof Error ? e.message : 'Please try again.')); } },
    { text: 'Delete chat', style: 'destructive', onPress: () => Alert.alert('Delete this chat?', 'The messages in this conversation will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { void apiRequest(`/chat/sessions/${item.id}`, { method: 'DELETE' }).then(() => query.refetch()).catch((e) => Alert.alert('Could not delete chat', e instanceof Error ? e.message : 'Please try again.')); } },
    ]) },
  ]);
  if (query.isLoading && !query.data) return <Loading />;
  return <Page eyebrow="YOUR STUDY ASSISTANT" title="Hyper-Chat" right={<Pressable disabled={creating} onPress={() => void create()} style={{ backgroundColor: colors.yellow, borderRadius: 10, paddingHorizontal: 13, paddingVertical: 9 }}><Text style={{ color: colors.navy, fontFamily: FONTS.bodyMedium }}>{creating ? 'Starting…' : '+ Chat'}</Text></Pressable>}>
    <FlatList data={query.data || []} keyExtractor={(item) => item.id} contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }} renderItem={({ item }) => <Card onPress={() => router.push(`/chat/${item.id}`)} onLongPress={() => manage(item)} onDelete={() => deleteChat(item)}><Text style={{ color: colors.navy, fontFamily: FONTS.display, fontSize: 16 }}>{item.pinned ? '📌 ' : ''}{item.title}</Text><Text style={{ color: colors.textSoft, fontFamily: FONTS.body, fontSize: 12, marginTop: 7 }}>Updated {new Date(item.last_active_at).toLocaleDateString()}</Text></Card>} ListEmptyComponent={<Empty title="Ask your study assistant" detail="Start a conversation about your course, or ask questions about material in your repository." action={<PrimaryAction label="Start a chat" onPress={() => void create()} />} />} />
  </Page>;
}
