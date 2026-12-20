import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { COLORS, FONTS } from '@/constants/theme';

export function AuthFrame({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return <View style={styles.frame}><View style={styles.brand}><View style={styles.mark}><Text style={styles.markText}>H</Text></View><Text style={styles.brandText}>HYPER CAMPUS</Text></View><Text style={styles.title}>{title}</Text><Text style={styles.subtitle}>{subtitle}</Text>{children}</View>;
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput placeholderTextColor="#9293A0" style={styles.input} autoCapitalize="none" {...props} /></View>;
}
export function ActionButton({ label, onPress, busy, secondary }: { label: string; onPress: () => void; busy?: boolean; secondary?: boolean }) {
  return <Pressable disabled={busy} onPress={onPress} style={[styles.button, secondary && styles.secondary, busy && { opacity: 0.7 }]}>{busy ? <ActivityIndicator color={secondary ? COLORS.navy : '#fff'} /> : <Text style={[styles.buttonText, secondary && { color: COLORS.navy }]}>{label}</Text>}</Pressable>;
}
export function InlineLink({ children, onPress }: { children: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={styles.linkWrap}><Text style={styles.link}>{children}</Text></Pressable>;
}
export const styles = StyleSheet.create({
  frame: { flexGrow: 1, paddingHorizontal: 25, paddingTop: 28, paddingBottom: 32, backgroundColor: COLORS.surface },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 42 }, mark: { backgroundColor: COLORS.yellow, width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  markText: { color: COLORS.navy, fontFamily: FONTS.display, fontSize: 20 }, brandText: { fontFamily: FONTS.display, color: COLORS.navy, letterSpacing: 1.3, fontSize: 12 },
  title: { color: COLORS.navy, fontFamily: FONTS.display, fontSize: 31, marginBottom: 8 }, subtitle: { color: COLORS.textSoft, fontFamily: FONTS.body, fontSize: 15, lineHeight: 22, marginBottom: 26 },
  field: { gap: 7, marginBottom: 15 }, label: { color: COLORS.navy, fontFamily: FONTS.bodyMedium, fontSize: 13 }, input: { color: COLORS.navy, fontFamily: FONTS.body, fontSize: 16, backgroundColor: COLORS.surfaceRaised, borderColor: COLORS.border, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 52 },
  button: { backgroundColor: COLORS.navy, minHeight: 53, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: 9 }, secondary: { backgroundColor: COLORS.yellowWash, marginTop: 8 }, buttonText: { color: '#fff', fontFamily: FONTS.bodyMedium, fontSize: 16 }, linkWrap: { alignSelf: 'center', padding: 14, marginTop: 7 }, link: { color: COLORS.navy, fontFamily: FONTS.bodyMedium, fontSize: 14 },
});
