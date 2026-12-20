import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import 'react-native-reanimated';
import { useEffect } from 'react';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk';
import { IBMPlexSans_400Regular, IBMPlexSans_500Medium } from '@expo-google-fonts/ibm-plex-sans';
import { useColorScheme } from '@/components/useColorScheme';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '@/src/store/auth';
import * as WebBrowser from 'expo-web-browser';
import { View } from 'react-native';
import { useState } from 'react';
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
  const [fontsLoaded] = useFonts({
    SpaceGrotesk_600SemiBold,
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
  });
  const [minimumSplashElapsed, setMinimumSplashElapsed] = useState(false);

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

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <StatusBar style="auto" />
        <View style={{ flex: 1 }}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
          </Stack>
          {fontsLoaded && (!appReady || !minimumSplashElapsed) && <AnimatedBrandSplash />}
        </View>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
