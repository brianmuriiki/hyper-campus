import { useColorScheme } from 'react-native';
import { DARK_COLORS, LIGHT_COLORS } from '@/constants/theme';
import { useThemeStore } from '@/src/store/theme';

export function useAppColors() {
  const mode = useThemeStore((state) => state.mode);
  const deviceScheme = useColorScheme();
  const resolved = mode === 'system' ? deviceScheme : mode;
  return resolved === 'dark' ? DARK_COLORS : LIGHT_COLORS;
}
