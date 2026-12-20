import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS } from '@/constants/theme';

export function Page({ title, eyebrow, children, right }: { title: string; eyebrow?: string; children: ReactNode; right?: ReactNode }) {
  return <View style={ui.page}><View style={ui.heading}>{<View style={{ flex: 1 }}>{eyebrow ? <Text style={ui.eyebrow}>{eyebrow}</Text> : null}<Text style={ui.title}>{title}</Text></View>}{right}</View>{children}</View>;
}
export function Card({ children, onPress, onLongPress }: { children: ReactNode; onPress?: () => void; onLongPress?: () => void }) { return <Pressable accessibilityRole={onPress ? 'button' : undefined} disabled={!onPress && !onLongPress} onPress={onPress} onLongPress={onLongPress} style={({ pressed }) => [ui.card, pressed && onPress && ui.cardPressed]}><View style={ui.cardAccent} /><View style={ui.cardContent}>{children}</View>{onPress ? <Text style={ui.cardArrow}>›</Text> : null}</Pressable>; }
export function PrimaryAction({ label, onPress }: { label: string; onPress: () => void }) { return <Pressable onPress={onPress} style={ui.action}><Text style={ui.actionText}>{label}</Text></Pressable>; }
export function Loading() { return <View style={ui.center}><ActivityIndicator color={COLORS.navy} /></View>; }
export function Empty({ title, detail, action }: { title: string; detail: string; action?: ReactNode }) { return <View style={ui.empty}><Text style={ui.emptyTitle}>{title}</Text><Text style={ui.detail}>{detail}</Text>{action}</View>; }
export function Label({ children }: { children: string }) { return <Text style={ui.label}>{children}</Text>; }
export const ui = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.surface, paddingHorizontal: 20, paddingTop: 25 },
  heading: { flexDirection: 'row', alignItems: 'center', marginBottom: 23 },
  eyebrow: { color: COLORS.textSoft, fontFamily: FONTS.bodyMedium, letterSpacing: 1.4, fontSize: 10, marginBottom: 6 },
  title: { color: COLORS.navy, fontFamily: FONTS.display, fontSize: 30, letterSpacing: -0.5 },
  card: { backgroundColor: COLORS.surfaceRaised, borderRadius: 18, padding: 0, marginBottom: 12, flexDirection: 'row', alignItems: 'stretch', overflow: 'hidden', shadowColor: COLORS.navy, shadowOpacity: 0.055, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  cardPressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
  cardAccent: { width: 4, backgroundColor: COLORS.yellow },
  cardContent: { flex: 1, paddingVertical: 17, paddingHorizontal: 16 },
  cardArrow: { alignSelf: 'center', color: COLORS.textSoft, fontSize: 25, paddingHorizontal: 15, marginTop: -3 },
  action: { backgroundColor: COLORS.navy, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  actionText: { color: '#fff', fontFamily: FONTS.bodyMedium, fontSize: 14 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { backgroundColor: COLORS.yellowWash, borderRadius: 22, padding: 24, alignItems: 'center', marginTop: 12, borderTopWidth: 3, borderTopColor: COLORS.yellow },
  emptyTitle: { color: COLORS.navy, fontFamily: FONTS.display, fontSize: 19, textAlign: 'center' },
  detail: { color: COLORS.textSoft, fontFamily: FONTS.body, fontSize: 14, lineHeight: 21, textAlign: 'center', marginVertical: 9 },
  label: { color: COLORS.textSoft, fontFamily: FONTS.bodyMedium, fontSize: 12 },
});
