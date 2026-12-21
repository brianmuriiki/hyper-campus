import { useAppColors } from '@/components/useAppColors';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Alert, FlatList, Linking, Pressable, RefreshControl, Text } from 'react-native';
import { apiRequest } from '@/src/api/client';
import { FONTS } from '@/constants/theme';
import { Card, Empty, Loading, Page } from '@/components/FeatureUI';

type Unit = { id: string; name: string; course: string };
type FileRecord = { id: string; original_filename: string; file_type: string; ingestion_status: string; failure_reason?: string | null; byte_size: number };
const types: Record<string, string> = { pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' };
export default function UnitDetailScreen() {
  const colors = useAppColors();
  const { unitId } = useLocalSearchParams<{ unitId: string }>(); const [uploading, setUploading] = useState(false);
  const unitQuery = useQuery({ queryKey: ['unit', unitId], queryFn: async () => (await apiRequest<{ unit: Unit }>(`/units/${unitId}`)).unit });
  const filesQuery = useQuery({ queryKey: ['unit-files', unitId], queryFn: async () => (await apiRequest<{ files: FileRecord[] }>(`/units/${unitId}/files`)).files, refetchInterval: 5000 });
  const upload = async () => {
    const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, type: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'image/png', 'image/jpeg', 'image/webp'] });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0]; const ext = asset.name.split('.').pop()?.toLowerCase() || ''; const contentType = types[ext];
    if (!contentType) return Alert.alert('File not supported', 'Choose a PDF, DOCX, PPTX, PNG, JPG, or WEBP file.');
    setUploading(true);
    try {
      const bytes = await (await fetch(asset.uri)).arrayBuffer();
      if (bytes.byteLength < 1) throw new Error('The selected file is empty. Choose a file with content and try again.');
      if (bytes.byteLength > 50 * 1024 * 1024) throw new Error('Files must be smaller than 50 MB.');
      const prepared = await apiRequest<{ file: FileRecord; uploadUrl: string }>(`/units/${unitId}/files/upload`, { method: 'POST', body: JSON.stringify({ filename: asset.name, contentType, byteSize: bytes.byteLength }) });
      await apiRequest(prepared.uploadUrl, { method: 'PUT', headers: { 'Content-Type': contentType }, body: bytes });
      await apiRequest(`/files/${prepared.file.id}/complete`, { method: 'POST' }); await filesQuery.refetch();
    } catch (e) { Alert.alert('Upload failed', e instanceof Error ? e.message : 'Please try again.'); }
    finally { setUploading(false); }
  };
  const openFile = async (fileId: string) => { try { const { downloadUrl } = await apiRequest<{ downloadUrl: string }>(`/files/${fileId}/download`); await WebBrowser.openBrowserAsync(downloadUrl, { presentationStyle: WebBrowser.WebBrowserPresentationStyle.FORM_SHEET, controlsColor: colors.navy }); } catch (e) { Alert.alert('Could not open file', e instanceof Error ? e.message : 'Please try again.'); } };
  const deleteFile = (file: FileRecord) => Alert.alert('Delete file?', `Delete ${file.original_filename} and its processed study content?`, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => { void apiRequest(`/files/${file.id}`, { method: 'DELETE' }).then(() => filesQuery.refetch()).catch((e) => Alert.alert('Could not delete file', e instanceof Error ? e.message : 'Please try again.')); } },
  ]);
  if (unitQuery.isLoading || !unitQuery.data) return <Loading />;
  const unit = unitQuery.data;
  return <Page eyebrow={unit.course} title={unit.name} right={<Pressable disabled={uploading} onPress={() => void upload()} style={{ backgroundColor: colors.yellow, paddingHorizontal: 13, paddingVertical: 9, borderRadius: 10 }}><Text style={{ fontFamily: FONTS.bodyMedium, color: colors.navy }}>{uploading ? 'Uploading…' : '+ File'}</Text></Pressable>}>
    <Text style={{ color: colors.textSoft, fontFamily: FONTS.body, marginBottom: 14 }}>Study files and ingestion status</Text>
    <FlatList data={filesQuery.data || []} keyExtractor={(item) => item.id} refreshControl={<RefreshControl refreshing={filesQuery.isRefetching} onRefresh={() => void filesQuery.refetch()} />} renderItem={({ item }) => <Card onPress={() => void openFile(item.id)} onDelete={() => deleteFile(item)}><Text numberOfLines={2} style={{ color: colors.navy, fontFamily: FONTS.bodyMedium, fontSize: 15 }}>{item.original_filename}</Text><Text style={{ color: item.ingestion_status === 'failed' ? '#A63838' : colors.textSoft, fontFamily: FONTS.body, fontSize: 12, marginTop: 8 }}>{item.ingestion_status === 'ready' ? 'Ready for AI chat' : item.ingestion_status === 'failed' ? `Processing failed${item.failure_reason ? `: ${item.failure_reason}` : ''}` : item.ingestion_status === 'processing' ? 'Processing…' : 'Waiting to process'}</Text></Card>} ListEmptyComponent={<Empty title="No files in this unit" detail="Upload lecture notes or study materials. They’ll be processed for your AI study chat." />} />
  </Page>;
}
