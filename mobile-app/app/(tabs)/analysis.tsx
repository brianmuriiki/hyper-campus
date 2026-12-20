import { useAppColors } from '@/components/useAppColors';
import { useQuery } from '@tanstack/react-query';
import { ScrollView, Text, View } from 'react-native';
import { apiRequest } from '@/src/api/client';
import { FONTS } from '@/constants/theme';
import { Card, Loading, Page } from '@/components/FeatureUI';
type Day = { day: string; seconds: number | string }; type UnitStudy = { unit_id: string; name: string; seconds: number | string };
export default function AnalysisScreen() {
  const colors = useAppColors();
  const days = useQuery({ queryKey: ['study-days'], queryFn: async () => (await apiRequest<{ days: Day[] }>('/analysis/study-time/day?days=7')).days });
  const units = useQuery({ queryKey: ['study-units'], queryFn: async () => (await apiRequest<{ units: UnitStudy[] }>('/analysis/study-time/unit')).units });
  if (days.isLoading || units.isLoading) return <Loading />;
  const total = (days.data || []).reduce((n, d) => n + Number(d.seconds || 0), 0);
  const max = Math.max(1, ...(days.data || []).map((d) => Number(d.seconds || 0)));
  const format = (seconds: number) => seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m`;
  return <Page eyebrow="YOUR LEARNING HABITS" title="Analysis"><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 28 }}><Card><Text style={{ color: colors.textSoft, fontFamily: FONTS.bodyMedium, fontSize: 12 }}>STUDY TIME · LAST 7 DAYS</Text><Text style={{ color: colors.navy, fontFamily: FONTS.display, fontSize: 30, marginTop: 7 }}>{format(total)}</Text><Text style={{ color: colors.textSoft, fontFamily: FONTS.body, fontSize: 13 }}>Total time spent in Hyper-Chat</Text><View style={{ height: 120, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', marginTop: 22 }}>{(days.data || []).map((d) => { const height = Math.max(4, (Number(d.seconds || 0) / max) * 92); return <View key={d.day} style={{ alignItems: 'center', flex: 1 }}><View style={{ width: 20, height, borderRadius: 7, backgroundColor: colors.yellow }} /><Text style={{ color: colors.textSoft, fontFamily: FONTS.body, fontSize: 10, marginTop: 7 }}>{new Date(`${d.day}T12:00:00`).toLocaleDateString(undefined, { weekday: 'narrow' })}</Text></View>; })}</View></Card>
    <Text style={{ color: colors.navy, fontFamily: FONTS.display, fontSize: 18, marginTop: 10, marginBottom: 12 }}>Time by unit</Text>{(units.data || []).length ? (units.data || []).map((unit) => <Card key={unit.unit_id}><View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}><Text numberOfLines={2} style={{ color: colors.navy, fontFamily: FONTS.bodyMedium, flex: 1 }}>{unit.name}</Text><Text style={{ color: colors.textSoft, fontFamily: FONTS.bodyMedium }}>{format(Number(unit.seconds || 0))}</Text></View></Card>) : <Card><Text style={{ color: colors.textSoft, fontFamily: FONTS.body }}>Start a chat to see study time by unit.</Text></Card>}</ScrollView></Page>;
}
