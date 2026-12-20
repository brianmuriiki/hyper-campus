import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, Text, View } from 'react-native';
import { FONTS } from '@/constants/theme';
import { useAppColors } from '@/components/useAppColors';

type ScreenPlaceholderProps = {
  title: string;
  description: string;
};

export default function ScreenPlaceholder({ title, description }: ScreenPlaceholderProps) {
  const colors = useAppColors(); const styles = createStyles(colors);
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <Text style={styles.brand}>HYPER CAMPUS</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        <View style={styles.note}>
          <View style={styles.dot} />
          <Text style={styles.noteText}>Mobile app foundation is ready</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: import('@/constants/theme').AppColors) { return StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 28 },
  brand: { color: colors.textSoft, fontSize: 12, fontWeight: '600', letterSpacing: 2 },
  title: { color: colors.navy, fontFamily: FONTS.display, fontSize: 30, fontWeight: '600', marginTop: 24 },
  description: { color: colors.textSoft, fontFamily: FONTS.body, fontSize: 16, lineHeight: 24, marginTop: 10, maxWidth: 360 },
  note: { alignItems: 'center', alignSelf: 'flex-start', backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 12, borderWidth: 1, flexDirection: 'row', gap: 10, marginTop: 28, paddingHorizontal: 14, paddingVertical: 12 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.yellow },
  noteText: { color: colors.navy, fontFamily: FONTS.body, fontSize: 13, fontWeight: '500' },
}); }
