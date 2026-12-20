import { useAppColors } from '@/components/useAppColors';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, FlatList, Pressable, Text } from 'react-native';
import { apiRequest } from '@/src/api/client';
import { useAuthStore } from '@/src/store/auth';
import { FONTS } from '@/constants/theme';
import { Card, Loading, Page } from '@/components/FeatureUI';
type Room = { type: string; name: string; created_by?: string; year?: number; course?: string; user_role?: string; moderator_scope?: { year?: number; course?: string } | null }; type Member = { id: string; name: string; admission_number?: string }; type Mute = { user_id: string; name: string };
export default function RoomMembersScreen() {
  const colors = useAppColors();
  const { roomId } = useLocalSearchParams<{ roomId: string }>(); const user = useAuthStore((s) => s.user); const [selected, setSelected] = useState<string[]>([]); const [busy, setBusy] = useState(false);
  const room = useQuery({ queryKey: ['discussion-room', roomId], queryFn: async () => (await apiRequest<{ room: Room }>(`/discussions/rooms/${roomId}`)).room });
  const members = useQuery({ queryKey: ['cohort-members', user?.year_of_study, user?.course], queryFn: async () => (await apiRequest<{ members: Member[] }>(`/discussions/cohort-members?year=${user?.year_of_study}&course=${encodeURIComponent(user?.course || '')}`)).members, enabled: !!user?.year_of_study && !!user?.course });
  const canModerate = user?.role === 'admin' || (user?.role === 'moderator' && Number(room.data?.moderator_scope?.year) === Number(room.data?.year) && room.data?.moderator_scope?.course?.toLowerCase() === room.data?.course?.toLowerCase());
  const mutes = useQuery({ queryKey: ['room-mutes', roomId], queryFn: async () => (await apiRequest<{ mutes: Mute[] }>(`/discussions/rooms/${roomId}/mutes`)).mutes, enabled: canModerate });
  if (room.isLoading || members.isLoading || !room.data) return <Loading />;
  const toggle = (id: string) => setSelected((old) => old.includes(id) ? old.filter((x) => x !== id) : [...old, id]);
  const invite = async () => { setBusy(true); try { await apiRequest(`/discussions/rooms/${roomId}/members`, { method: 'POST', body: JSON.stringify({ memberIds: selected }) }); Alert.alert('Invitations sent', 'Selected students will see an invitation in Discussion.'); router.back(); } catch (e) { Alert.alert('Could not invite students', e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); } };
  const canInvite = room.data.type === 'custom' && (room.data.created_by === user?.id || user?.role === 'admin');
  const toggleMute = async (member: Member) => { const muted = mutes.data?.some((m) => m.user_id === member.id); try { await apiRequest(muted ? `/discussions/rooms/${roomId}/mutes/${member.id}` : `/discussions/rooms/${roomId}/mutes`, muted ? { method: 'DELETE' } : { method: 'POST', body: JSON.stringify({ userId: member.id }) }); await mutes.refetch(); } catch (e) { Alert.alert('Could not update member', e instanceof Error ? e.message : 'Please try again.'); } };
  return <Page eyebrow={room.data.name} title="Room members" right={<Pressable onPress={() => router.back()}><Text style={{ color: colors.navy, fontFamily: FONTS.bodyMedium }}>Done</Text></Pressable>}><Text style={{ color: colors.textSoft, fontFamily: FONTS.body, marginBottom: 12 }}>{canInvite ? 'Tap to select students to invite. Hold a member to manage moderation.' : 'Students in your course and year.'}</Text><FlatList data={(members.data || []).filter((m) => m.id !== user?.id)} keyExtractor={(m) => m.id} renderItem={({ item }) => { const muted = mutes.data?.some((m) => m.user_id === item.id); return <Card onPress={() => canInvite && toggle(item.id)} onLongPress={() => canModerate && Alert.alert(item.name, 'Manage this cohort member.', [{ text: 'Cancel', style: 'cancel' }, { text: muted ? 'Unmute' : 'Mute', onPress: () => void toggleMute(item) }])}><Text style={{ color: colors.navy, fontFamily: FONTS.bodyMedium }}>{selected.includes(item.id) ? '✓  ' : ''}{item.name}{muted ? ' · muted' : ''}</Text>{item.admission_number ? <Text style={{ color: colors.textSoft, fontFamily: FONTS.body, fontSize: 12, marginTop: 3 }}>{item.admission_number}</Text> : null}{canModerate ? <Text style={{ color: colors.textSoft, fontFamily: FONTS.body, fontSize: 10, marginTop: 5 }}>Hold to {muted ? 'unmute' : 'mute'}</Text> : null}</Card>; }} ListFooterComponent={canInvite ? <Pressable disabled={!selected.length || busy} onPress={() => void invite()} style={{ backgroundColor: colors.action, borderRadius: 12, padding: 14, alignItems: 'center', marginVertical: 12, opacity: selected.length ? 1 : 0.5 }}><Text style={{ color: '#fff', fontFamily: FONTS.bodyMedium }}>{busy ? 'Sending…' : `Invite ${selected.length || ''} student${selected.length === 1 ? '' : 's'}`}</Text></Pressable> : undefined} />
  </Page>;
}
