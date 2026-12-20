import { ReactNode } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { FONTS } from '@/constants/theme';
import { useAppColors } from '@/components/useAppColors';

export function Page({ title, eyebrow, children, right }: { title: string; eyebrow?: string; children: ReactNode; right?: ReactNode }) {
  const colors = useAppColors();
  const { width } = useWindowDimensions();
  const horizontal = Math.max(16, Math.min(24, width * 0.055));
  return <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.surface }}><View style={{ flex: 1, paddingHorizontal: horizontal, paddingTop: width < 360 ? 16 : 20 }}><View style={styles.heading}><View style={{ flex: 1, minWidth: 0 }}>{eyebrow ? <Text numberOfLines={1} style={[styles.eyebrow, { color: colors.textSoft }]}>{eyebrow}</Text> : null}<Text numberOfLines={2} style={[styles.title, { color: colors.navy }]}>{title}</Text></View>{right}</View>{children}</View></SafeAreaView>;
}
export function Card({ children, onPress, onLongPress, onDelete }: { children: ReactNode; onPress?: () => void; onLongPress?: () => void; onDelete?: () => void }) {
  const colors = useAppColors();
  return <View style={[styles.card, { backgroundColor: colors.surfaceRaised, shadowColor: colors.navy }]}><View style={[styles.cardAccent, { backgroundColor: colors.yellow }]} /><Pressable accessibilityRole={onPress ? 'button' : undefined} disabled={!onPress && !onLongPress} onPress={onPress} onLongPress={onLongPress} style={({ pressed }) => [styles.cardContent, pressed && onPress && styles.cardPressed]}>{children}</Pressable>{onDelete ? <Pressable accessibilityRole="button" accessibilityLabel="Delete" onPress={onDelete} hitSlop={6} style={styles.cardDelete}><Text style={[styles.deleteText, { color: colors.danger }]}>Delete</Text></Pressable> : onPress ? <Text style={[styles.cardArrow, { color: colors.textSoft }]}>›</Text> : null}</View>;
}
export function PrimaryAction({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const colors = useAppColors();
  return <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.action, { backgroundColor: colors.action }, disabled && { opacity: 0.55 }, pressed && { opacity: 0.8 }]}><Text style={styles.actionText}>{label}</Text></Pressable>;
}
export function Loading() { const colors = useAppColors(); return <View style={[styles.center, { backgroundColor: colors.surface }]}><ActivityIndicator color={colors.navy} /></View>; }
export function Empty({ title, detail, action }: { title: string; detail: string; action?: ReactNode }) {
  const colors = useAppColors();
  return <View style={[styles.empty, { backgroundColor: colors.yellowWash, borderTopColor: colors.yellow }]}><Text style={[styles.emptyTitle, { color: colors.navy }]}>{title}</Text><Text style={[styles.detail, { color: colors.textSoft }]}>{detail}</Text>{action}</View>;
}
export function Label({ children }: { children: string }) { const colors = useAppColors(); return <Text style={[styles.label, { color: colors.textSoft }]}>{children}</Text>; }

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 23 },
  eyebrow: { fontFamily: FONTS.bodyMedium, letterSpacing: 1.4, fontSize: 10, marginBottom: 6 },
  title: { fontFamily: FONTS.display, fontSize: 30, letterSpacing: -0.5 },
  card: { borderRadius: 18, padding: 0, marginBottom: 12, flexDirection: 'row', alignItems: 'stretch', overflow: 'hidden', shadowOpacity: 0.055, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  cardPressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
  cardAccent: { width: 4 },
  cardContent: { flex: 1, minWidth: 0, paddingVertical: 17, paddingHorizontal: 16 },
  cardArrow: { alignSelf: 'center', fontSize: 25, paddingHorizontal: 12, marginTop: -3 },
  cardDelete: { alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 12 },
  deleteText: { fontFamily: FONTS.bodyMedium, fontSize: 12 },
  action: { borderRadius: 14, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  actionText: { color: '#fff', fontFamily: FONTS.bodyMedium, fontSize: 14 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { borderRadius: 22, padding: 24, alignItems: 'center', marginTop: 12, borderTopWidth: 3 },
  emptyTitle: { fontFamily: FONTS.display, fontSize: 19, textAlign: 'center' },
  detail: { fontFamily: FONTS.body, fontSize: 14, lineHeight: 21, textAlign: 'center', marginVertical: 9 },
  label: { fontFamily: FONTS.bodyMedium, fontSize: 12 },
});
