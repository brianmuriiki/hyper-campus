import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View, useWindowDimensions } from 'react-native';
import { FONTS, type AppColors } from '@/constants/theme';
import { useAppColors } from '@/components/useAppColors';

export function AuthFrame({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const colors = useAppColors(); const { width } = useWindowDimensions(); const styles = createStyles(colors, width);
  return <View style={styles.frame}><View style={styles.brand}><View style={styles.mark}><Text style={styles.markText}>H</Text></View><Text style={styles.brandText}>HYPER CAMPUS</Text></View><Text style={styles.title}>{title}</Text><Text style={styles.subtitle}>{subtitle}</Text>{children}</View>;
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const colors = useAppColors(); const { width } = useWindowDimensions(); const styles = createStyles(colors, width);
  return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput placeholderTextColor={colors.textSoft} style={styles.input} autoCapitalize="none" {...props} /></View>;
}
export function ActionButton({ label, onPress, busy, secondary }: { label: string; onPress: () => void; busy?: boolean; secondary?: boolean }) {
  const colors = useAppColors(); const { width } = useWindowDimensions(); const styles = createStyles(colors, width);
  return <Pressable accessibilityRole="button" disabled={busy} onPress={onPress} style={[styles.button, secondary && styles.secondary, busy && { opacity: 0.7 }]}>{busy ? <ActivityIndicator color={secondary ? colors.navy : '#fff'} /> : <Text style={[styles.buttonText, secondary && { color: colors.navy }]}>{label}</Text>}</Pressable>;
}
export function InlineLink({ children, onPress }: { children: string; onPress: () => void }) {
  const colors = useAppColors(); const { width } = useWindowDimensions(); const styles = createStyles(colors, width);
  return <Pressable onPress={onPress} style={styles.linkWrap}><Text style={styles.link}>{children}</Text></Pressable>;
}
function createStyles(colors: AppColors, width: number) {
  return StyleSheet.create({
    frame: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: width < 360 ? 18 : 25, paddingTop: width < 360 ? 20 : 28, paddingBottom: 32, backgroundColor: colors.surface },
    brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: width < 360 ? 26 : 42 }, mark: { backgroundColor: colors.yellow, width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    markText: { color: '#16213D', fontFamily: FONTS.display, fontSize: 20 }, brandText: { fontFamily: FONTS.display, color: colors.navy, letterSpacing: 1.3, fontSize: 12 },
    title: { color: colors.navy, fontFamily: FONTS.display, fontSize: width < 360 ? 28 : 31, marginBottom: 8 }, subtitle: { color: colors.textSoft, fontFamily: FONTS.body, fontSize: 15, lineHeight: 22, marginBottom: 26 },
    field: { gap: 7, marginBottom: 15 }, label: { color: colors.navy, fontFamily: FONTS.bodyMedium, fontSize: 13 }, input: { color: colors.navy, fontFamily: FONTS.body, fontSize: 16, backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 52 },
    button: { backgroundColor: colors.action, minHeight: 53, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: 9 }, secondary: { backgroundColor: colors.yellowWash, marginTop: 8 }, buttonText: { color: '#fff', fontFamily: FONTS.bodyMedium, fontSize: 16 }, linkWrap: { alignSelf: 'center', padding: 14, marginTop: 7 }, link: { color: colors.navy, fontFamily: FONTS.bodyMedium, fontSize: 14 },
  });
}
