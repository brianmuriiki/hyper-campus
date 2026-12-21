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
import { Linking, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { FONTS, type AppColors } from '@/constants/theme';
import { useAppColors } from '@/components/useAppColors';
import { useThemeStore } from '@/src/store/theme';
import { AnimatedBrandSplash } from '@/components/AnimatedBrandSplash';
import type { NotificationResponse } from 'expo-notifications';
import { useRouter } from 'expo-router';
import { requestAndRegisterPushNotifications } from '@/src/notifications/push';
import { isRuntimeAtLeast } from '@/src/updates/runtime';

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
  const colors = useAppColors();
  const restore = useAuthStore((state) => state.restore);
  const user = useAuthStore((state) => state.user);
  const appReady = useAuthStore((state) => state.ready);
  const initializeTheme = useThemeStore((state) => state.initialize);
  const themeMode = useThemeStore((state) => state.mode);
  const resolvedScheme = themeMode === 'system' ? colorScheme : themeMode;
  const { isUpdatePending } = Updates.useUpdates();
  const [fontsLoaded] = useFonts({
    SpaceGrotesk_600SemiBold,
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
  });
  const [minimumSplashElapsed, setMinimumSplashElapsed] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const [downloadPromptDismissed, setDownloadPromptDismissed] = useState(false);
  const updateCheckStarted = useRef(false);
  const pendingPushResponse = useRef<NotificationResponse | null>(null);
  const updateStyles = createUpdateStyles(colors);
  const router = useRouter();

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
  useEffect(() => { void initializeTheme(); }, [initializeTheme]);

  useEffect(() => {
    if (!isRuntimeAtLeast(Updates.runtimeVersion, '1.0.3') || (Platform.OS !== 'android' && Platform.OS !== 'ios')) return;
    let active = true;
    let responseListener: { remove: () => void } | undefined;
    void import('expo-notifications').then((Notifications) => {
      if (!active) return;
      Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });
      responseListener = Notifications.addNotificationResponseReceivedListener((response) => {
        if (!appReady || !user) { pendingPushResponse.current = response; return; }
        const data = response.notification.request.content.data as { type?: string; roomId?: string };
        if (data.type === 'discussion' && data.roomId) router.push(`/discussion/${data.roomId}`);
        else router.push('/(tabs)/notifications');
      });
    }).catch(() => {});
    return () => { active = false; responseListener?.remove(); };
  }, [appReady, router, user]);

  useEffect(() => {
    if (!appReady || !user || !isRuntimeAtLeast(Updates.runtimeVersion, '1.0.3') || (Platform.OS !== 'android' && Platform.OS !== 'ios')) return;
    void import('expo-notifications').then((Notifications) => Notifications.getPermissionsAsync()).then((permission) => {
      if (permission.status === 'granted') void requestAndRegisterPushNotifications().catch(() => {});
    }).catch(() => {});
    const response = pendingPushResponse.current;
    if (response) {
      pendingPushResponse.current = null;
      const data = response.notification.request.content.data as { type?: string; roomId?: string };
      if (data.type === 'discussion' && data.roomId) router.push(`/discussion/${data.roomId}`);
      else router.push('/(tabs)/notifications');
    }
  }, [appReady, router, user]);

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

  const needsDownloadUpdate = Updates.isEnabled && !isRuntimeAtLeast(Updates.runtimeVersion, '1.0.4');

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={resolvedScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <StatusBar style={resolvedScheme === 'dark' ? 'light' : 'dark'} />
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
          <Modal visible={needsDownloadUpdate && appReady && minimumSplashElapsed && !updateReady && !downloadPromptDismissed} transparent animationType="fade" onRequestClose={() => setDownloadPromptDismissed(true)}>
            <View style={updateStyles.backdrop}>
              <View style={updateStyles.panel}>
                <View style={updateStyles.icon}><Text style={updateStyles.iconText}>↗</Text></View>
                <Text style={updateStyles.title}>A new app version is available</Text>
                <Text style={updateStyles.message}>Install Hyper Campus v1.0.4 to get the latest fixes. This update needs a new download.</Text>
                <Pressable accessibilityRole="button" onPress={() => { setDownloadPromptDismissed(true); void Linking.openURL('https://hyper-campus.vercel.app/#download'); }} style={updateStyles.primary}>
                  <Text style={updateStyles.primaryText}>Download v1.0.4</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => setDownloadPromptDismissed(true)} style={updateStyles.secondary}>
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

function createUpdateStyles(colors: AppColors) {
  return StyleSheet.create({
    backdrop: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#11182799' },
    panel: { alignItems: 'center', alignSelf: 'center', width: '100%', maxWidth: 420, padding: 24, borderRadius: 22, backgroundColor: colors.surface },
    icon: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.yellowWash },
    iconText: { color: colors.navy, fontSize: 32, fontWeight: '600' },
    title: { marginTop: 16, color: colors.navy, fontFamily: FONTS.display, fontSize: 21, textAlign: 'center' },
    message: { marginTop: 8, color: colors.textSoft, fontFamily: FONTS.body, fontSize: 14, lineHeight: 21, textAlign: 'center' },
    primary: { alignSelf: 'stretch', alignItems: 'center', marginTop: 20, padding: 14, borderRadius: 13, backgroundColor: colors.action },
    primaryText: { color: '#fff', fontFamily: FONTS.bodyMedium, fontSize: 14 },
    secondary: { paddingHorizontal: 18, paddingVertical: 12 },
    secondaryText: { color: colors.textSoft, fontFamily: FONTS.bodyMedium, fontSize: 13 },
  });
}
