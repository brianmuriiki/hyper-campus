import { useAppColors } from '@/components/useAppColors';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Linking, Modal, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiRequest } from '@/src/api/client';
import { useAuthStore } from '@/src/store/auth';
import { FONTS } from '@/constants/theme';
import { Loading } from '@/components/FeatureUI';
type Message = { id: string; user_id: string; content: string; created_at: string; users?: { name: string }; read_by?: { id: string }[] };
type Room = { id: string; name: string; closed: boolean; type: string; created_by: string; user_role?: string; year?: number; course?: string; moderator_scope?: { year?: number; course?: string } | null };
export default function DiscussionRoomScreen() {
  const colors = useAppColors();
  const { roomId, createMeet } = useLocalSearchParams<{ roomId: string; createMeet?: string }>(); const user = useAuthStore((s) => s.user); const [draft, setDraft] = useState(''); const [sending, setSending] = useState(false); const [meetOpen, setMeetOpen] = useState(false); const [meetUrl, setMeetUrl] = useState(''); const list = useRef<FlatList>(null); const autoMeetStarted = useRef(false);
  const roomQuery = useQuery({ queryKey: ['discussion-room', roomId], queryFn: async () => (await apiRequest<{ room: Room }>(`/discussions/rooms/${roomId}`)).room });
  const messages = useQuery({ queryKey: ['discussion-messages', roomId], queryFn: async () => (await apiRequest<{ messages: Message[] }>(`/discussions/rooms/${roomId}/messages`)).messages, refetchInterval: 4000 });
  useEffect(() => { void apiRequest(`/discussions/rooms/${roomId}/read`, { method: 'POST' }).catch(() => {}); void apiRequest(`/discussions/rooms/${roomId}/presence`, { method: 'POST' }).catch(() => {}); }, [roomId, messages.data?.length]);
  useEffect(() => { list.current?.scrollToEnd({ animated: true }); }, [messages.data?.length]);
  const send = async () => { const content = draft.trim(); if (!content || sending) return; setSending(true); setDraft(''); try { await apiRequest(`/discussions/rooms/${roomId}/messages`, { method: 'POST', body: JSON.stringify({ content }) }); await messages.refetch(); } catch (e) { setDraft(content); Alert.alert('Message not sent', e instanceof Error ? e.message : 'Please try again.'); } finally { setSending(false); } };
  const call = useQuery({ queryKey: ['discussion-call', roomId], queryFn: async () => (await apiRequest<{ call: { meet_url?: string | null; started_by: string; users?: { name?: string } } | null }>(`/discussions/rooms/${roomId}/call`)).call, refetchInterval: 12000 });
  const startCall = async () => { try { await Linking.openURL('https://meet.google.com/new'); setMeetOpen(true); } catch { setMeetOpen(true); } };
  useEffect(() => { if (createMeet === '1' && roomQuery.data && !autoMeetStarted.current) { autoMeetStarted.current = true; void startCall(); } }, [createMeet, roomQuery.data]);
  const shareCall = async () => { try { await apiRequest(`/discussions/rooms/${roomId}/call`, { method: 'POST', body: JSON.stringify({ meetUrl: meetUrl.trim() }) }); setMeetOpen(false); setMeetUrl(''); await call.refetch(); } catch (e) { Alert.alert('Could not share call', e instanceof Error ? e.message : 'Paste a valid Google Meet link.'); } };
  const endCall = async () => { try { await apiRequest(`/discussions/rooms/${roomId}/call`, { method: 'DELETE' }); await call.refetch(); } catch (e) { Alert.alert('Could not end call', e instanceof Error ? e.message : 'Please try again.'); } };
  if (roomQuery.isLoading || !roomQuery.data) return <Loading />;
  const room = roomQuery.data;
  const deleteMessage = (messageId: string) => Alert.alert('Delete message?', 'This message will be removed from the room.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => { void apiRequest(`/discussions/messages/${messageId}`, { method: 'DELETE' }).then(() => messages.refetch()).catch((e) => Alert.alert('Could not delete message', e instanceof Error ? e.message : 'Please try again.')); } },
  ]);
  const manageRoom = () => Alert.alert('Manage room', 'Choose a room action.', [
    { text: 'Cancel', style: 'cancel' },
    { text: room.closed ? 'Reopen room' : 'Close room', onPress: () => { void apiRequest(`/discussions/rooms/${roomId}`, { method: 'PATCH', body: JSON.stringify({ closed: !room.closed }) }).then(() => roomQuery.refetch()).catch((e) => Alert.alert('Could not update room', e instanceof Error ? e.message : 'Please try again.')); } },
    ...(user?.role === 'admin' || room.created_by === user?.id ? [{ text: 'Delete room', style: 'destructive' as const, onPress: () => Alert.alert('Delete room?', 'All messages in this room will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { void apiRequest(`/discussions/rooms/${roomId}`, { method: 'DELETE' }).then(() => router.back()).catch((e) => Alert.alert('Could not delete room', e instanceof Error ? e.message : 'Please try again.')); } },
    ]) }] : []),
  ]);
  const canModerateRoom = user?.role === 'admin' || (user?.role === 'moderator' && Number(room.moderator_scope?.year) === Number(room.year) && room.moderator_scope?.course?.toLowerCase() === room.course?.toLowerCase());
  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.surface }}>
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.surface }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={{ padding: 12, borderBottomWidth: 1, borderColor: colors.border, flexDirection: 'row', alignItems: 'center' }}>
        <Pressable onPress={() => router.back()} style={{ padding: 7 }}><Text style={{ fontSize: 20, color: colors.navy }}>‹</Text></Pressable>
        <View style={{ flex: 1, marginLeft: 6 }}><Text numberOfLines={1} style={{ color: colors.navy, fontFamily: FONTS.display, fontSize: 17 }}>{room.name}</Text><Text style={{ color: colors.textSoft, fontFamily: FONTS.body, fontSize: 11 }}>{room.closed ? 'Closed room' : 'Cohort discussion'}</Text></View>
        <Pressable onPress={() => router.push(`/discussion/${roomId}/members`)} style={{ padding: 8 }}><Text style={{ color: colors.navy, fontFamily: FONTS.bodyMedium }}>People</Text></Pressable>
        {call.data?.meet_url ? <>
          <Pressable onPress={() => void Linking.openURL(call.data!.meet_url!)} style={{ padding: 8 }}><Text style={{ color: '#46754D', fontFamily: FONTS.bodyMedium }}>Join</Text></Pressable>
          {call.data.started_by === user?.id || user?.role === 'admin' ? <Pressable onPress={() => Alert.alert('End call?', 'The link will be removed for everyone.', [{ text: 'Cancel', style: 'cancel' }, { text: 'End call', style: 'destructive', onPress: () => void endCall() }])} style={{ padding: 5 }}><Text style={{ color: '#A63838', fontSize: 12 }}>End</Text></Pressable> : null}
        </> : <Pressable onPress={() => void startCall()} style={{ padding: 8 }}><Text style={{ color: colors.navy, fontFamily: FONTS.bodyMedium }}>＋ Meet</Text></Pressable>}
        {room.type === 'custom' && (room.created_by === user?.id || canModerateRoom) ? <Pressable onPress={manageRoom} style={{ padding: 8 }}><Text style={{ color: colors.navy, fontFamily: FONTS.bodyMedium }}>•••</Text></Pressable> : null}
      </View>
      <FlatList ref={list} data={messages.data || []} keyExtractor={(m) => m.id} contentContainerStyle={{ padding: 12, flexGrow: 1 }} renderItem={({ item }) => {
        const mine = item.user_id === user?.id;
        return <Pressable onLongPress={() => mine && deleteMessage(item.id)} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '88%', backgroundColor: mine ? colors.action : colors.surfaceRaised, borderColor: colors.border, borderWidth: mine ? 0 : 1, borderRadius: 14, padding: 11, marginVertical: 4 }}>
          <Text style={{ color: mine ? '#F4B400' : colors.textSoft, fontFamily: FONTS.bodyMedium, fontSize: 11, marginBottom: 4 }}>{mine ? 'You' : item.users?.name || 'Student'}</Text>
          <Text style={{ color: mine ? '#fff' : colors.navy, fontFamily: FONTS.body, fontSize: 15, lineHeight: 21 }}>{item.content}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 5 }}><Text style={{ color: mine ? '#D0D2DB' : colors.textSoft, fontSize: 10 }}>{new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>{mine ? <Text style={{ color: item.read_by?.length ? '#F4B400' : '#D0D2DB', marginLeft: 5, fontSize: 11 }}>{item.read_by?.length ? '✓✓' : '✓'}</Text> : null}</View>
        </Pressable>;
      }} />
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end', padding: 10, backgroundColor: colors.surfaceRaised, borderTopWidth: 1, borderColor: colors.border }}><TextInput multiline editable={!room.closed} value={draft} onChangeText={setDraft} placeholder={room.closed ? 'This room is closed' : 'Write a message…'} placeholderTextColor={colors.textSoft} style={{ flex: 1, maxHeight: 110, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 12, color: colors.navy }} /><Pressable disabled={room.closed || sending || !draft.trim()} onPress={() => void send()} style={{ backgroundColor: colors.action, borderRadius: 13, padding: 13, opacity: room.closed ? 0.5 : 1 }}><Text style={{ color: '#fff', fontFamily: FONTS.bodyMedium }}>Send</Text></Pressable></View>
    <Modal transparent visible={meetOpen} animationType="fade" onRequestClose={() => setMeetOpen(false)}><View style={{ flex: 1, backgroundColor: '#0007', justifyContent: 'center', padding: 22 }}><View style={{ backgroundColor: colors.surface, borderRadius: 18, padding: 19 }}><Text style={{ color: colors.navy, fontFamily: FONTS.display, fontSize: 18 }}>Share your Google Meet</Text><Text style={{ color: colors.textSoft, fontFamily: FONTS.body, marginTop: 5, marginBottom: 14 }}>Create a meeting, then paste its link here for your room.</Text><TextInput value={meetUrl} onChangeText={setMeetUrl} autoCapitalize="none" keyboardType="url" placeholder="https://meet.google.com/…" placeholderTextColor={colors.textSoft} style={{ backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderWidth: 1, borderRadius: 11, padding: 12, color: colors.navy, marginBottom: 12 }} /><Pressable onPress={() => void shareCall()} style={{ backgroundColor: colors.action, borderRadius: 11, padding: 13, alignItems: 'center' }}><Text style={{ color: '#fff', fontFamily: FONTS.bodyMedium }}>Share with room</Text></Pressable><Pressable onPress={() => setMeetOpen(false)} style={{ alignItems: 'center', padding: 12 }}><Text style={{ color: colors.textSoft }}>Cancel</Text></Pressable></View></View></Modal>
    </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
