import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { API_BASE_URL, apiRequest, getApiAccessToken } from '@/src/api/client';
import { FONTS } from '@/constants/theme';
import { useAppColors } from '@/components/useAppColors';
import { Loading } from '@/components/FeatureUI';

type Message = { id: string; role: 'user' | 'assistant'; content: string; created_at: string };
type PickedAttachment = { uri: string; name: string; type: string; size?: number };
export default function ChatRoomScreen() {
  const colors = useAppColors();
  const bubble = { maxWidth: '88%' as const, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 11, marginBottom: 10 };
  const userBubble = { ...bubble, alignSelf: 'flex-end' as const, backgroundColor: colors.navy, borderBottomRightRadius: 5 };
  const assistantBubble = { ...bubble, alignSelf: 'flex-start' as const, backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 5 };
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>(); const [draft, setDraft] = useState(''); const [attachment, setAttachment] = useState<PickedAttachment | null>(null); const [sending, setSending] = useState(false); const [streamText, setStreamText] = useState(''); const list = useRef<FlatList>(null);
  const query = useQuery({ queryKey: ['chat-messages', sessionId], queryFn: async () => (await apiRequest<{ messages: Message[] }>(`/chat/sessions/${sessionId}/messages`)).messages });
  useEffect(() => { list.current?.scrollToEnd({ animated: true }); }, [query.data?.length, streamText]);
  const send = () => {
    const message = draft.trim() || (attachment ? `Please help me study this attachment: ${attachment.name}` : ''); if (!message || sending) return; setDraft(''); setSending(true); setStreamText('');
    void (async () => {
      try {
        let uploaded: { storageKey: string; name: string; type: string } | null = null;
        if (attachment) {
          const bytes = await (await fetch(attachment.uri)).arrayBuffer();
          if (bytes.byteLength > 25 * 1024 * 1024) throw new Error('Attachments must be smaller than 25 MB.');
          const prepared = await apiRequest<{ attachment: { storageKey: string; name: string; type: string }; uploadUrl: string }>('/chat/attachments', { method: 'POST', body: JSON.stringify({ filename: attachment.name, contentType: attachment.type, byteSize: bytes.byteLength }) });
          await apiRequest(prepared.uploadUrl, { method: 'PUT', headers: { 'Content-Type': attachment.type }, body: bytes });
          uploaded = prepared.attachment; setAttachment(null);
        }
        startStream({ sessionId, message, attachment: uploaded });
      } catch (e) { setSending(false); Alert.alert('Could not send message', e instanceof Error ? e.message : 'Please try again.'); }
    })();
  };
  const startStream = async ({ sessionId: activeId, message, attachment: uploaded }: { sessionId: string; message: string; attachment: { storageKey: string; name: string; type: string } | null }) => {
    await apiRequest(`/chat/sessions/${activeId}/heartbeat`, { method: 'POST', body: JSON.stringify({ seconds: 1 }) }).catch(() => {});
    const xhr = new XMLHttpRequest(); let consumed = 0; let pending = '';
    xhr.open('POST', `${API_BASE_URL}/chat/message`); xhr.setRequestHeader('Authorization', `Bearer ${getApiAccessToken() || ''}`); xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.onprogress = () => { const part = xhr.responseText.slice(consumed); consumed = xhr.responseText.length; pending += part; const lines = pending.split('\n'); pending = lines.pop() || ''; for (const line of lines) if (line.startsWith('data: ')) { try { const data = JSON.parse(line.slice(6)); if (data.token) setStreamText((old) => old + data.token); if (data.error) { setSending(false); Alert.alert('Chat error', data.error); } } catch {} } };
    xhr.onload = () => { setSending(false); setStreamText(''); if (xhr.status >= 200 && xhr.status < 300) void query.refetch(); else Alert.alert('Chat error', 'The assistant could not respond. Please try again.'); };
    xhr.onerror = () => { setSending(false); Alert.alert('Connection error', 'Could not reach the chat service.'); };
    xhr.send(JSON.stringify({ sessionId: activeId, message, model: 'openrouter/free', attachmentStorageKey: uploaded?.storageKey, attachmentName: uploaded?.name, attachmentType: uploaded?.type }));
    setTimeout(() => void query.refetch(), 250);
  };
  const pickAttachment = async () => { const picked = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, type: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'image/png', 'image/jpeg', 'image/webp'] }); if (picked.canceled || !picked.assets[0]) return; const file = picked.assets[0]; if (file.size && file.size > 25 * 1024 * 1024) return Alert.alert('File too large', 'Choose a file smaller than 25 MB.'); if (!file.mimeType || !['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'image/png', 'image/jpeg', 'image/webp'].includes(file.mimeType)) return Alert.alert('File not supported', 'Choose a PDF, DOCX, PPTX, PNG, JPG, or WEBP file.'); setAttachment({ uri: file.uri, name: file.name, type: file.mimeType, size: file.size }); };
  if (query.isLoading && !query.data) return <Loading />;
  return <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.surface }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}><View style={{ paddingHorizontal: 17, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border, flexDirection: 'row', alignItems: 'center' }}><Pressable onPress={() => router.back()} style={{ padding: 8 }}><Text style={{ fontSize: 20, color: colors.navy }}>‹</Text></Pressable><Text style={{ color: colors.navy, fontFamily: FONTS.display, fontSize: 18, marginLeft: 8 }}>Study chat</Text></View>
    <FlatList ref={list} data={query.data || []} keyExtractor={(m) => m.id} contentContainerStyle={{ padding: 15, paddingBottom: 25, flexGrow: 1 }} renderItem={({ item }) => <View style={[bubble, item.role === 'user' ? userBubble : assistantBubble]}><Text style={{ fontFamily: FONTS.body, color: item.role === 'user' ? '#fff' : colors.navy, fontSize: 15, lineHeight: 22 }}>{item.content}</Text></View>} ListEmptyComponent={<View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28 }}><Text style={{ fontFamily: FONTS.display, color: colors.navy, fontSize: 19 }}>What are you studying today?</Text><Text style={{ fontFamily: FONTS.body, color: colors.textSoft, textAlign: 'center', marginTop: 8 }}>Ask a question and Hyper-Chat can use your processed study materials.</Text></View>} ListFooterComponent={streamText ? <View style={[bubble, assistantBubble]}><Text style={{ fontFamily: FONTS.body, color: colors.navy, fontSize: 15, lineHeight: 22 }}>{streamText}</Text></View> : sending ? <Text style={{ color: colors.textSoft, fontFamily: FONTS.body, padding: 14 }}>Thinking…</Text> : undefined} />
    {attachment ? <View style={{ paddingHorizontal: 13, paddingTop: 8, backgroundColor: colors.surfaceRaised, flexDirection: 'row', alignItems: 'center', gap: 10 }}><Text numberOfLines={1} style={{ flex: 1, color: colors.navy, fontFamily: FONTS.bodyMedium }}>{attachment.name}</Text><Pressable onPress={() => setAttachment(null)}><Text style={{ color: '#A63838' }}>Remove</Text></Pressable></View> : null}<View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, borderTopWidth: 1, borderTopColor: colors.border, padding: 10, backgroundColor: colors.surfaceRaised }}><Pressable onPress={() => void pickAttachment()} style={{ padding: 10 }}><Text style={{ color: colors.navy, fontFamily: FONTS.bodyMedium }}>＋</Text></Pressable><TextInput multiline value={draft} onChangeText={setDraft} placeholder="Ask Hyper-Chat…" placeholderTextColor={colors.textSoft} style={{ flex: 1, maxHeight: 120, borderColor: colors.border, borderWidth: 1, borderRadius: 15, paddingHorizontal: 14, paddingVertical: 11, color: colors.navy, fontFamily: FONTS.body }} /><Pressable disabled={sending || (!draft.trim() && !attachment)} onPress={send} style={{ backgroundColor: colors.navy, borderRadius: 14, paddingHorizontal: 17, paddingVertical: 13, opacity: sending ? 0.6 : 1 }}><Text style={{ color: '#fff', fontFamily: FONTS.bodyMedium }}>Send</Text></Pressable></View>
  </KeyboardAvoidingView>;
}
