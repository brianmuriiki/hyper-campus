import { useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { FONTS } from '@/constants/theme';
import { useAppColors } from '@/components/useAppColors';

type Props = {
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'danger' | 'soft';
  disabled?: boolean;
  busy?: boolean;
  compact?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
};

export function FancyButton({ label, onPress, tone = 'primary', disabled, busy, compact, style, accessibilityLabel }: Props) {
  const colors = useAppColors();
  const scale = useRef(new Animated.Value(1)).current;
  const backgroundColor = tone === 'danger' ? colors.danger : tone === 'soft' ? colors.yellowWash : colors.action;
  const foregroundColor = tone === 'soft' ? colors.navy : '#fff';
  const animate = (toValue: number) => Animated.spring(scale, { toValue, useNativeDriver: true, speed: 28, bounciness: 7 }).start();

  return <Animated.View style={[{ transform: [{ scale }], alignSelf: compact ? 'flex-start' : 'stretch' }, style]}>
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel || label} disabled={disabled || busy} onPress={onPress} onPressIn={() => animate(0.96)} onPressOut={() => animate(1)} style={({ pressed }) => [styles.button, { backgroundColor, minHeight: compact ? 40 : 48, paddingHorizontal: compact ? 13 : 18 }, (disabled || busy) && styles.disabled, pressed && styles.pressed]}>
      <Text style={[styles.label, { color: foregroundColor }]}>{busy ? `${label}…` : label}</Text>
    </Pressable>
  </Animated.View>;
}

const styles = StyleSheet.create({
  button: { borderRadius: 14, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', shadowColor: '#13251F', shadowOpacity: 0.16, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  label: { fontFamily: FONTS.bodyMedium, fontSize: 13 },
  disabled: { opacity: 0.55 },
  pressed: { opacity: 0.92 },
});
