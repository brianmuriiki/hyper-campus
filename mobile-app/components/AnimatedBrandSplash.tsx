import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { FONTS } from '@/constants/theme';
import { useAppColors } from '@/components/useAppColors';

export function AnimatedBrandSplash() {
  const colors = useAppColors();
  const styles = createStyles(colors);
  const entrance = useRef(new Animated.Value(0)).current;
  const orbit = useRef(new Animated.Value(0)).current;
  const reverseOrbit = useRef(new Animated.Value(0)).current;
  const dots = useRef([new Animated.Value(0.35), new Animated.Value(0.35), new Animated.Value(0.35)]).current;

  useEffect(() => {
    const orbitLoop = Animated.loop(Animated.timing(orbit, {
      toValue: 1, duration: 5200, easing: Easing.linear, useNativeDriver: true,
    }));
    const reverseLoop = Animated.loop(Animated.timing(reverseOrbit, {
      toValue: 1, duration: 7600, easing: Easing.linear, useNativeDriver: true,
    }));
    const dotLoops = dots.map((dot, index) => Animated.loop(Animated.sequence([
      Animated.delay(index * 180),
      Animated.timing(dot, { toValue: 1, duration: 360, useNativeDriver: true }),
      Animated.timing(dot, { toValue: 0.35, duration: 480, useNativeDriver: true }),
      Animated.delay(420),
    ])));

    orbitLoop.start();
    reverseLoop.start();
    dotLoops.forEach((loop) => loop.start());
    Animated.spring(entrance, {
      toValue: 1, damping: 13, stiffness: 115, mass: 0.8, useNativeDriver: true,
    }).start();

    return () => {
      orbitLoop.stop();
      reverseLoop.stop();
      dotLoops.forEach((loop) => loop.stop());
    };
  }, [dots, entrance, orbit, reverseOrbit]);

  const orbitRotation = orbit.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const reverseRotation = reverseOrbit.interpolate({ inputRange: [0, 1], outputRange: ['360deg', '0deg'] });

  return (
    <View accessibilityLabel="Loading Hyper Campus" accessibilityRole="progressbar" style={styles.container}>
      <View style={styles.brandBlock}>
        <View style={styles.orbitStage}>
          <View style={styles.outerRing} />
          <Animated.View style={[styles.orbitTrack, styles.outerTrack, { transform: [{ rotate: orbitRotation }] }]}>
            <View style={styles.yellowOrb} />
          </Animated.View>
          <Animated.View style={[styles.orbitTrack, styles.innerTrack, { transform: [{ rotate: reverseRotation }] }]}>
            <View style={styles.sageOrb} />
          </Animated.View>
          <Animated.View style={[styles.appIconFrame, {
            opacity: entrance,
            transform: [{ scale: entrance.interpolate({ inputRange: [0, 1], outputRange: [0.72, 1] }) }],
          }]}>
            <Image source={require('../assets/images/icon.png')} style={styles.appIcon} resizeMode="contain" />
          </Animated.View>
        </View>
        <Animated.View style={{ opacity: entrance }}>
          <Text style={styles.title}>hyper-campus</Text>
          <Text style={styles.subtitle}>LEARN BEYOND LIMITS</Text>
        </Animated.View>
      </View>
      <View style={styles.loadingRow}>
        {dots.map((opacity, index) => <Animated.View key={index} style={[styles.loadingDot, { opacity }]} />)}
      </View>
    </View>
  );
}

function createStyles(colors: import('@/constants/theme').AppColors) { return StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    zIndex: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  brandBlock: { alignItems: 'center', transform: [{ translateY: -24 }] },
  orbitStage: { width: 272, height: 272, alignItems: 'center', justifyContent: 'center', marginBottom: 25 },
  outerRing: {
    position: 'absolute', width: 248, height: 248, borderRadius: 124,
    borderWidth: 1, borderColor: colors.border,
  },
  orbitTrack: { position: 'absolute', alignItems: 'center' },
  outerTrack: { width: 248, height: 248 },
  innerTrack: { width: 190, height: 190 },
  yellowOrb: { width: 13, height: 13, borderRadius: 7, backgroundColor: colors.yellow, marginTop: -6 },
  sageOrb: { width: 11, height: 11, borderRadius: 6, backgroundColor: colors.sage, marginTop: -5 },
  appIconFrame: {
    width: 112, height: 112, borderRadius: 30, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.navy, shadowColor: colors.navy, shadowOpacity: 0.16,
    shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 8,
  },
  appIcon: { width: 82, height: 82, borderRadius: 20 },
  title: { color: colors.navy, fontFamily: FONTS.display, fontSize: 29, letterSpacing: -1, textAlign: 'center' },
  subtitle: { color: colors.textSoft, fontFamily: FONTS.bodyMedium, fontSize: 10, letterSpacing: 2.1, marginTop: 8, textAlign: 'center' },
  loadingRow: { position: 'absolute', bottom: 68, flexDirection: 'row', gap: 8 },
  loadingDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.yellow },
}); }
