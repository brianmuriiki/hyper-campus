import { useAppColors } from '@/components/useAppColors';
import { FancyButton } from '@/components/FancyButton';
import { useQuery } from '@tanstack/react-query';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Modal, Pressable, Text, TextInput, View } from 'react-native';
import { apiRequest } from '@/src/api/client';
import { useAuthStore } from '@/src/store/auth';
import { FONTS } from '@/constants/theme';
import { Card, Empty, Loading, Page, PrimaryAction } from '@/components/FeatureUI';
type Room = { id: string; name: string; type: string; created_by: string; member_count: number; closed: boolean; course: string; year: number };
type Invite = { id: string; discussion_rooms: { id: string; name: string }; users: { name: string } };
export default function DiscussionScreen() {
  const colors = useAppColors();
  const user = useAuthStore((s) => s.user); const [open, setOpen] = useState(false); const [name, setName] = useState(''); const [busy, setBusy] = useState(false);
  const rooms = useQuery({ queryKey: ['discussion-rooms', user?.year_of_study, user?.course], queryFn: async () => { const { room } = await apiRequest<{ room: Room }>('/discussions/auto-room'); const { rooms } = await apiRequest<{ rooms: Room[] }>(`/discussions/rooms?year=${user?.year_of_study}&course=${encodeURIComponent(user?.course || '')}`); return [room, ...rooms.filter((r) => r.id !== room.id)]; }, enabled: !!user?.year_of_study && !!user?.course });
  const invites = useQuery({ queryKey: ['discussion-invites'], queryFn: async () => (await apiRequest<{ invites: Invite[] }>('/discussions/invites')).invites });
  useFocusEffect(useCallback(() => { void rooms.refetch(); void invites.refetch(); }, [rooms.refetch, invites.refetch]));
  const createRoom = async () => { if (!name.trim()) return; setBusy(true); try { const { room } = await apiRequest<{ room: Room }>('/discussions/rooms', { method: 'POST', body: JSON.stringify({ name: name.trim() }) }); setOpen(false); setName(''); await rooms.refetch(); router.push(`/discussion/${room.id}`); } catch (e) { Alert.alert('Could not create room', e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); } };
  const deleteRoom = (room: Room) => Alert.alert('Delete room?', `“${room.name}” and its messages will be deleted permanently.`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete room', style: 'destructive', onPress: () => { void apiRequest(`/discussions/rooms/${room.id}`, { method: 'DELETE' }).then(() => rooms.refetch()).catch((e) => Alert.alert('Could not delete room', e instanceof Error ? e.message : 'Please try again.')); } },
  ]);
  const inviteAction = async (inviteId: string, status: 'accepted' | 'declined') => { try { await apiRequest(`/discussions/invites/${inviteId}`, { method: 'PATCH', body: JSON.stringify({ status }) }); await invites.refetch(); await rooms.refetch(); } catch (e) { Alert.alert('Could not update invitation', e instanceof Error ? e.message : 'Please try again.'); } };
  if (rooms.isLoading && !rooms.data) return <Loading />;
  return <Page eyebrow="YOUR COURSE COHORT" title="Discussion" right={<Pressable onPress={() => setOpen(true)} style={{ padding: 10, backgroundColor: colors.yellow, borderRadius: 10 }}><Text style={{ fontFamily: FONTS.bodyMedium, color: colors.navy }}>+ Room</Text></Pressable>}>
    {invites.data?.length ? <View style={{ marginBottom: 12 }}><Text style={{ color: colors.navy, fontFamily: FONTS.display, fontSize: 16, marginBottom: 8 }}>Room invitations ({invites.data.length})</Text>{invites.data.map((invite) => <Card key={invite.id}><Text style={{ color: colors.navy, fontFamily: FONTS.bodyMedium }}>{invite.users?.name} invited you to {invite.discussion_rooms?.name}</Text><View style={{ flexDirection: 'row', gap: 16, marginTop: 12 }}><Pressable onPress={() => void inviteAction(invite.id, 'accepted')}><Text style={{ color: '#46754D', fontFamily: FONTS.bodyMedium }}>Accept</Text></Pressable><Pressable onPress={() => void inviteAction(invite.id, 'declined')}><Text style={{ color: colors.textSoft, fontFamily: FONTS.bodyMedium }}>Decline</Text></Pressable></View></Card>)}</View> : null}
    <FlatList data={rooms.data || []} keyExtractor={(item) => item.id} contentContainerStyle={{ flexGrow: 1 }} renderItem={({ item }) => {
      const canDelete = item.type === 'custom' && (item.created_by === user?.id || user?.role === 'admin');
      return <Card onPress={() => router.push(`/discussion/${item.id}`)}><View style={{ flex: 1 }}><Text style={{ color: colors.navy, fontFamily: FONTS.display, fontSize: 17 }}>{item.name}</Text><Text style={{ color: colors.textSoft, fontFamily: FONTS.body, marginTop: 5 }}>{item.type === 'auto' ? 'Course cohort room' : 'Private room'} · {item.member_count || 1} members{item.closed ? ' · Closed' : ''}</Text><Pressable onPress={() => router.push({ pathname: '/discussion/[roomId]', params: { roomId: item.id, createMeet: '1' } })} style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', marginTop: 13, paddingVertical: 8, paddingHorizontal: 11, borderRadius: 10, backgroundColor: colors.yellowWash }}><Text style={{ color: colors.navy, fontFamily: FONTS.bodyMedium, fontSize: 12 }}>＋ Create Google Meet</Text></Pressable></View>{canDelete ? <View style={{ alignSelf: 'flex-start', marginTop: 8 }}><FancyButton label="Delete room" tone="danger" compact onPress={() => deleteRoom(item)} /></View> : null}</Card>;
    }} ListEmptyComponent={<Empty title="Connect with your cohort" detail="Your course discussion rooms will appear here." />} />
    <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}><View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#0007' }}><View style={{ backgroundColor: colors.surface, padding: 20, borderRadius: 18 }}><Text style={{ fontFamily: FONTS.display, fontSize: 20, color: colors.navy, marginBottom: 15 }}>Create discussion room</Text><TextInput value={name} onChangeText={setName} placeholder="Room name" placeholderTextColor={colors.textSoft} style={{ backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.border, borderRadius: 11, padding: 13, marginBottom: 12 }} /><PrimaryAction label={busy ? 'Creating…' : 'Create room'} onPress={() => void createRoom()} disabled={busy} /><Pressable onPress={() => setOpen(false)} style={{ padding: 12, alignItems: 'center' }}><Text style={{ color: colors.textSoft }}>Cancel</Text></Pressable></View></View></Modal>
  </Page>;
}
