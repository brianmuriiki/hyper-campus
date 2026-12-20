import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import 'react-native-reanimated';
import { useEffect, useRef, useState } from 'react';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk';
import { IBMPlexSans_400Regular, IBMPlexSans_500Medium } from '@expo-google-fonts/ibm-plex-sans';
import { useColorScheme } from '@/components/useColorScheme';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '@/src/store/auth';
import * as WebBrowser from 'expo-web-browser';
import * as Updates from 'expo-updates';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS } from '@/constants/theme';
import { AnimatedBrandSplash } from '@/components/AnimatedBrandSplash';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
});

SplashScreen.preventAutoHideAsync();
WebBrowser.maybeCompleteAuthSession();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const restore = useAuthStore((state) => state.restore);
  const appReady = useAuthStore((state) => state.ready);
  const { isUpdatePending } = Updates.useUpdates();
  const [fontsLoaded] = useFonts({
    SpaceGrotesk_600SemiBold,
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
  });
  const [minimumSplashElapsed, setMinimumSplashElapsed] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const updateCheckStarted = useRef(false);

  useEffect(() => {
    if (!fontsLoaded) return;
    void SplashScreen.hideAsync();
    const timer = setTimeout(() => setMinimumSplashElapsed(true), 1_350);
    return () => clearTimeout(timer);
  }, [fontsLoaded]);

  // Keep a font-loading issue from leaving the native splash screen visible forever.
  useEffect(() => {
    const fallback = setTimeout(() => { void SplashScreen.hideAsync(); }, 2_500);
    return () => clearTimeout(fallback);
  }, []);

  useEffect(() => { void restore(); }, [restore]);

  useEffect(() => {
    if (isUpdatePending) {
      setUpdateReady(true);
      return;
    }
    if (!appReady || !fontsLoaded || !minimumSplashElapsed || !Updates.isEnabled || updateCheckStarted.current) return;
    updateCheckStarted.current = true;
    let active = true;
    void (async () => {
      try {
        const result = await Updates.checkForUpdateAsync();
        if (!result.isAvailable) return;
        const fetched = await Updates.fetchUpdateAsync();
        if (active && fetched.isNew) setUpdateReady(true);
      } catch {
        // A failed update check should not block opening the app.
      }
    })();
    return () => { active = false; };
  }, [appReady, fontsLoaded, isUpdatePending, minimumSplashElapsed]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <StatusBar style="auto" />
        <View style={{ flex: 1 }}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
          </Stack>
          {fontsLoaded && (!appReady || !minimumSplashElapsed) && <AnimatedBrandSplash />}
          <Modal visible={updateReady} transparent animationType="fade" onRequestClose={() => setUpdateReady(false)}>
            <View style={updateStyles.backdrop}>
              <View style={updateStyles.panel}>
                <View style={updateStyles.icon}><Text style={updateStyles.iconText}>↻</Text></View>
                <Text style={updateStyles.title}>A Hyper Campus update is ready</Text>
                <Text style={updateStyles.message}>A new version is ready. Restart now to install the latest features and fixes.</Text>
                <Pressable accessibilityRole="button" onPress={() => { void Updates.reloadAsync(); }} style={updateStyles.primary}>
                  <Text style={updateStyles.primaryText}>Restart and update</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => setUpdateReady(false)} style={updateStyles.secondary}>
                  <Text style={updateStyles.secondaryText}>Later</Text>
                </Pressable>
              </View>
            </View>
          </Modal>
        </View>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

const updateStyles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#11182799' },
  panel: { alignItems: 'center', padding: 24, borderRadius: 22, backgroundColor: COLORS.surface },
  icon: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.yellowWash },
  iconText: { color: COLORS.navy, fontSize: 32, fontWeight: '600' },
  title: { marginTop: 16, color: COLORS.navy, fontFamily: FONTS.display, fontSize: 21, textAlign: 'center' },
  message: { marginTop: 8, color: COLORS.textSoft, fontFamily: FONTS.body, fontSize: 14, lineHeight: 21, textAlign: 'center' },
  primary: { alignSelf: 'stretch', alignItems: 'center', marginTop: 20, padding: 14, borderRadius: 13, backgroundColor: COLORS.navy },
  primaryText: { color: '#fff', fontFamily: FONTS.bodyMedium, fontSize: 14 },
  secondary: { paddingHorizontal: 18, paddingVertical: 12 },
  secondaryText: { color: COLORS.textSoft, fontFamily: FONTS.bodyMedium, fontSize: 13 },
});
