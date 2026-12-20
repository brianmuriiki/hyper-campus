import { useAppColors } from '@/components/useAppColors';
import { useQuery } from '@tanstack/react-query';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Modal, Pressable, RefreshControl, Text, TextInput, View } from 'react-native';
import { FONTS } from '@/constants/theme';
import { apiRequest } from '@/src/api/client';
import { Card, Empty, Loading, Page, PrimaryAction } from '@/components/FeatureUI';

type Unit = { id: string; name: string; course: string; file_count: number; created_at: string };
export default function RepositoryScreen() {
  const colors = useAppColors();
  const input = { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderWidth: 1, borderRadius: 11, padding: 13, marginBottom: 12, fontFamily: FONTS.body, color: colors.navy } as const;
  const [open, setOpen] = useState(false); const [name, setName] = useState(''); const [course, setCourse] = useState(''); const [busy, setBusy] = useState(false);
  const query = useQuery({ queryKey: ['units'], queryFn: async () => (await apiRequest<{ units: Unit[] }>('/units')).units });
  useFocusEffect(useCallback(() => { void query.refetch(); }, [query.refetch]));
  const create = async () => { if (!name.trim() || !course.trim()) return Alert.alert('Add unit details', 'Enter the unit name and course.'); setBusy(true); try { await apiRequest('/units', { method: 'POST', body: JSON.stringify({ name: name.trim(), course: course.trim() }) }); setName(''); setCourse(''); setOpen(false); await query.refetch(); } catch (e) { Alert.alert('Could not create unit', e instanceof Error ? e.message : 'Try again.'); } finally { setBusy(false); } };
  const deleteUnit = (item: Unit) => Alert.alert(item.name, 'Manage this unit', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete unit', style: 'destructive', onPress: () => Alert.alert('Delete unit?', 'Its files and study content will also be removed.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { void apiRequest(`/units/${item.id}`, { method: 'DELETE' }).then(() => query.refetch()).catch((e) => Alert.alert('Could not delete unit', e instanceof Error ? e.message : 'Please try again.')); } },
    ]) },
  ]);
  if (query.isLoading && !query.data) return <Loading />;
  return <Page eyebrow="YOUR STUDY SPACE" title="Repository" right={<Pressable onPress={() => setOpen(true)} style={{ backgroundColor: colors.yellow, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10 }}><Text style={{ color: colors.navy, fontFamily: FONTS.bodyMedium }}>+ Unit</Text></Pressable>}>
    <FlatList data={query.data || []} keyExtractor={(item) => item.id} contentContainerStyle={{ paddingBottom: 30, flexGrow: 1 }} refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={colors.navy} />} renderItem={({ item }) => <Card onPress={() => router.push(`/unit/${item.id}`)} onLongPress={() => deleteUnit(item)}><Text style={{ color: colors.navy, fontFamily: FONTS.display, fontSize: 18 }}>{item.name}</Text><Text style={{ color: colors.textSoft, fontFamily: FONTS.body, marginTop: 4 }}>{item.course}</Text><Text style={{ color: colors.textSoft, fontFamily: FONTS.bodyMedium, fontSize: 12, marginTop: 12 }}>{item.file_count || 0} study files · hold to manage</Text></Card>} ListEmptyComponent={<Empty title="Your repository starts here" detail="Create a unit, then add lecture notes and study materials." action={<PrimaryAction label="Create a unit" onPress={() => setOpen(true)} />} />} />
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}><View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#0007' }}><View style={{ backgroundColor: colors.surface, borderRadius: 18, padding: 20 }}><Text style={{ fontFamily: FONTS.display, fontSize: 20, color: colors.navy, marginBottom: 18 }}>New unit</Text><TextInput value={name} onChangeText={setName} placeholder="Unit name" style={input} /><TextInput value={course} onChangeText={setCourse} placeholder="Course" style={input} /><PrimaryAction label={busy ? 'Creating…' : 'Create unit'} onPress={() => void create()} /><Pressable onPress={() => setOpen(false)} style={{ alignItems: 'center', padding: 13 }}><Text style={{ color: colors.textSoft }}>Cancel</Text></Pressable></View></View></Modal>
  </Page>;
}
