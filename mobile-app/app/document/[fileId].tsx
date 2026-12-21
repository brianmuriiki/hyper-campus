import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { WebView } from 'react-native-webview';
import { apiRequest } from '@/src/api/client';
import { FONTS } from '@/constants/theme';
import { useAppColors } from '@/components/useAppColors';

type FileKind = 'pdf' | 'docx' | 'pptx' | 'image';

export default function DocumentViewerScreen() {
  const router = useRouter();
  const colors = useAppColors();
  const styles = createStyles(colors);
  const params = useLocalSearchParams<{ fileId: string; filename?: string; fileType?: string }>();
  const fileId = Array.isArray(params.fileId) ? params.fileId[0] : params.fileId;
  const filename = Array.isArray(params.filename) ? params.filename[0] : params.filename || 'Document';
  const fileType = (Array.isArray(params.fileType) ? params.fileType[0] : params.fileType) as FileKind | undefined;
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void apiRequest<{ downloadUrl: string }>(`/files/${fileId}/download`)
      .then(({ downloadUrl }) => { if (active) setUrl(downloadUrl); })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : 'Could not load this file.'); });
    return () => { active = false; };
  }, [fileId]);

  const viewerUrl = useMemo(() => {
    if (!url) return null;
    if (fileType === 'pdf') return `https://mozilla.github.io/pdf.js/web/viewer.html?file=${encodeURIComponent(url)}`;
    if (fileType === 'docx' || fileType === 'pptx') return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`;
    return url;
  }, [fileType, url]);

  return <SafeAreaView style={styles.screen}>
    <Stack.Screen options={{ headerShown: false }} />
    <View style={styles.header}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={styles.back}><Text style={styles.backText}>‹</Text></Pressable>
      <Text numberOfLines={1} style={styles.title}>{filename}</Text>
      <View style={styles.trailing} />
    </View>
    {!url && !error && <View style={styles.center}><ActivityIndicator color={colors.navy} /><Text style={styles.message}>Opening document…</Text></View>}
    {!!error && <View style={styles.center}><Text style={styles.errorTitle}>Couldn’t open this document</Text><Text style={styles.message}>{error}</Text></View>}
    {!!viewerUrl && fileType === 'image' && <Image source={{ uri: viewerUrl }} resizeMode="contain" style={styles.image} />}
    {!!viewerUrl && fileType !== 'image' && <WebView
      source={{ uri: viewerUrl }}
      style={styles.webview}
      originWhitelist={['https://*']}
      javaScriptEnabled
      domStorageEnabled
      startInLoadingState
      renderLoading={() => <View style={styles.loading}><ActivityIndicator color={colors.navy} /><Text style={styles.message}>Loading document…</Text></View>}
      renderError={() => <View style={styles.center}><Text style={styles.errorTitle}>Couldn’t display this document</Text><Text style={styles.message}>Check your connection and try opening it again.</Text></View>}
    />}
  </SafeAreaView>;
}

const createStyles = (colors: ReturnType<typeof useAppColors>) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  header: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border, backgroundColor: colors.surfaceRaised },
  back: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backText: { color: colors.navy, fontSize: 34, lineHeight: 38 },
  title: { flex: 1, color: colors.navy, fontFamily: FONTS.bodyMedium, fontSize: 15, marginHorizontal: 8 },
  trailing: { width: 20 },
  webview: { flex: 1, backgroundColor: colors.surface },
  image: { flex: 1, width: '100%' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  loading: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  message: { color: colors.textSoft, fontFamily: FONTS.body, fontSize: 14, textAlign: 'center', marginTop: 12 },
  errorTitle: { color: colors.navy, fontFamily: FONTS.display, fontSize: 20, textAlign: 'center' },
});
