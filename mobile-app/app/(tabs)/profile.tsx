import { router } from 'expo-router';
import Constants from 'expo-constants';
import * as ImagePicker from 'expo-image-picker';
import * as Updates from 'expo-updates';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { API_BASE_URL, apiRequest } from '@/src/api/client';
import { FONTS, type AppColors } from '@/constants/theme';
import { useAuthStore } from '@/src/store/auth';
import { useAppColors } from '@/components/useAppColors';
import { FancyButton } from '@/components/FancyButton';
import { useThemeStore } from '@/src/store/theme';
import { isValidPhoneNumber, normalizePhoneNumber } from '@/src/validation';
import { requestAndRegisterPushNotifications, type NotificationPreferences } from '@/src/notifications/push';
import { isRuntimeAtLeast } from '@/src/updates/runtime';

export default function ProfileScreen() {
  const colors = useAppColors(); const styles = createStyles(colors); const themeMode = useThemeStore((s) => s.mode); const setThemeMode = useThemeStore((s) => s.setMode);
  const user = useAuthStore((s) => s.user); const logout = useAuthStore((s) => s.logout); const updateProfile = useAuthStore((s) => s.updateProfile);
  const supportsPushNotifications = isRuntimeAtLeast(Updates.runtimeVersion, '1.0.3');
  const [supportOpen, setSupportOpen] = useState(false); const [complaint, setComplaint] = useState(''); const [sendingComplaint, setSendingComplaint] = useState(false);
  const [pictureRevision, setPictureRevision] = useState(0); const [pictureFailed, setPictureFailed] = useState(false); const [photoMenuOpen, setPhotoMenuOpen] = useState(false); const [deletePhotoOpen, setDeletePhotoOpen] = useState(false);
  const [notificationPreferences, setNotificationPreferences] = useState<NotificationPreferences>({ allow_push: false, announcements: true, discussion_messages: true }); const [loadingNotificationPreferences, setLoadingNotificationPreferences] = useState(true); const [savingNotificationPreferences, setSavingNotificationPreferences] = useState(false);
  const storedPictureUrl = user?.profile_picture_url;
  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    void apiRequest<{ preferences: NotificationPreferences }>('/notifications/preferences').then(({ preferences }) => { if (active) setNotificationPreferences(preferences); }).catch((error) => { if (active) Alert.alert('Could not load notification settings', error instanceof Error ? error.message : 'Please try again.'); }).finally(() => { if (active) setLoadingNotificationPreferences(false); });
    return () => { active = false; };
  }, [user?.id]);
  const avatarBaseUrl = storedPictureUrl?.includes('/public/avatars/') ? `${API_BASE_URL}/public/avatars/${user?.id}` : storedPictureUrl;
  const pictureUrl = avatarBaseUrl ? `${avatarBaseUrl}${avatarBaseUrl.includes('?') ? '&' : '?'}mobile_revision=${pictureRevision}` : null;
  const [editing, setEditing] = useState(false); const [name, setName] = useState(user?.name || ''); const [campus, setCampus] = useState(user?.campus || ''); const [phone, setPhone] = useState(user?.phone_number || ''); const [busy, setBusy] = useState(false); const [checkingUpdates, setCheckingUpdates] = useState(false);
  const signOut = () => Alert.alert('Sign out?', 'You can sign back in at any time.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Sign out', style: 'destructive', onPress: () => { void logout().then(() => router.replace('/login')); } }]);
  const save = async () => { if (!isValidPhoneNumber(phone)) return Alert.alert('Check your phone number', 'Enter 10 to 14 digits. You can include a leading +, spaces, or hyphens.'); setBusy(true); try { await updateProfile({ name, campus, phoneNumber: normalizePhoneNumber(phone) }); setEditing(false); } catch (e) { Alert.alert('Could not save profile', e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); } };
  const checkForUpdates = async () => {
    if (!Updates.isEnabled) return Alert.alert('Updates unavailable', 'This app build cannot receive over-the-air updates. Install the latest app version from the website.');
    setCheckingUpdates(true);
    try {
      const result = await Updates.checkForUpdateAsync();
      if (!result.isAvailable) return Alert.alert('You’re up to date', 'The latest version of Hyper Campus is installed.');
      await Updates.fetchUpdateAsync();
      Alert.alert('Update ready', 'The update is downloaded and ready to install.', [
        { text: 'Later', style: 'cancel' },
        { text: 'Restart now', onPress: () => { void Updates.reloadAsync(); } },
      ]);
    } catch (error) {
      Alert.alert('Could not check for updates', error instanceof Error ? error.message : 'Check your connection and try again.');
    } finally { setCheckingUpdates(false); }
  };
  const updateNotificationPreferences = async (next: NotificationPreferences) => {
    if (savingNotificationPreferences) return;
    setSavingNotificationPreferences(true);
    try {
      if (next.allow_push && !notificationPreferences.allow_push) await requestAndRegisterPushNotifications();
      const result = await apiRequest<{ preferences: NotificationPreferences }>('/notifications/preferences', { method: 'PUT', body: JSON.stringify({ allowPush: next.allow_push, announcements: next.announcements, discussionMessages: next.discussion_messages }) });
      setNotificationPreferences(result.preferences);
    } catch (error) {
      Alert.alert('Could not update notification settings', error instanceof Error ? error.message : 'Please try again.');
    } finally { setSavingNotificationPreferences(false); }
  };
  const changePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync(); if (!permission.granted) return Alert.alert('Photo access needed', 'Allow photo library access to choose a profile picture.');
    const pick = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.82 }); if (pick.canceled || !pick.assets[0]) return;
    const asset = pick.assets[0]; const type = asset.mimeType || 'image/jpeg'; if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) return Alert.alert('Unsupported image', 'Choose a PNG, JPG, or WEBP image.');
    if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) return Alert.alert('Image too large', 'Choose an image smaller than 5 MB.');
    setBusy(true); try { const blob = await (await fetch(asset.uri)).blob(); const payload = await apiRequest<{ publicUrl: string }>('/users/me/avatar', { method: 'PUT', headers: { 'Content-Type': type }, body: blob }); await updateProfile({ profilePictureUrl: payload.publicUrl }); setPictureFailed(false); setPictureRevision((revision) => revision + 1); } catch (e) { Alert.alert('Could not upload photo', e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); }
  };
  const deletePhoto = async () => {
    setBusy(true);
    try {
      await apiRequest('/users/me/avatar', { method: 'DELETE' });
      await updateProfile({ profilePictureUrl: null });
      setPictureFailed(false);
      setPictureRevision((revision) => revision + 1);
      setDeletePhotoOpen(false);
    } catch (e) {
      Alert.alert('Could not delete picture', e instanceof Error ? e.message : 'Please try again.');
    } finally { setBusy(false); }
  };
  const submitComplaint = async () => {
    const message = complaint.trim();
    if (!message) return;
    setSendingComplaint(true);
    try {
      await apiRequest('/support/complaints', { method: 'POST', body: JSON.stringify({ message }) });
      setComplaint(''); setSupportOpen(false);
      Alert.alert('Complaint sent', 'Your message has been sent to the admin for review.');
    } catch (error) {
      Alert.alert('Could not send complaint', error instanceof Error ? error.message : 'Please try again.');
    } finally { setSendingComplaint(false); }
  };
  const promptPhotoAction = () => setPhotoMenuOpen(true);
  const choosePhoto = () => {
    setPhotoMenuOpen(false);
    setTimeout(() => { void changePhoto(); }, 180);
  };
  return <SafeAreaView edges={['top', 'bottom']} style={styles.screen}><ScrollView style={styles.screen} contentContainerStyle={styles.content}><Text style={styles.eyebrow}>YOUR ACCOUNT</Text><Text style={styles.title}>Profile</Text><View style={styles.card}><View style={styles.top}><Pressable accessibilityRole="button" accessibilityLabel="Manage profile picture" disabled={busy} onPress={promptPhotoAction} style={styles.avatar}>{pictureUrl && !pictureFailed ? <Image key={pictureUrl} source={{ uri: pictureUrl }} style={styles.avatarImage} resizeMode="cover" onError={() => setPictureFailed(true)} /> : <Text style={styles.avatarText}>{user?.name?.trim().charAt(0).toUpperCase() || '?'}</Text>}</Pressable><View style={{ flex: 1 }}><Text style={styles.name}>{user?.name}</Text><Text style={styles.email}>{user?.email}</Text><Pressable disabled={busy} onPress={promptPhotoAction}><Text style={styles.editText}>{busy ? 'Working…' : pictureUrl ? 'Manage photo' : 'Add photo'}</Text></Pressable></View><Pressable onPress={() => { setName(user?.name || ''); setCampus(user?.campus || ''); setPhone(user?.phone_number || ''); setEditing(true); }} style={styles.editButton}><Text style={styles.editText}>Edit</Text></Pressable></View><Text style={styles.detail}>{user?.course} · Year {user?.year_of_study}</Text></View>
    <View style={styles.card}><Text style={styles.cardTitle}>Campus details</Text><Info label="Campus" value={user?.campus} /><Info label="Admission number" value={user?.admission_number} /><Info label="Phone" value={user?.phone_number} /><Info label="Student email" value={user?.student_email} /></View>
    <View style={styles.themeRow}><View style={{ flex: 1 }}><Text style={styles.cardTitle}>Dark mode</Text><Text style={styles.themeDetail}>Use a darker look across Hyper Campus</Text></View><Switch value={themeMode === 'dark'} onValueChange={(enabled) => { void setThemeMode(enabled ? 'dark' : 'light'); }} trackColor={{ false: colors.border, true: colors.sage }} thumbColor={themeMode === 'dark' ? colors.yellow : colors.surfaceRaised} accessibilityLabel="Dark mode" /></View>
    {supportsPushNotifications ? <View style={styles.card}><Text style={styles.cardTitle}>Notification settings</Text><Text style={styles.themeDetail}>Choose which alerts Hyper Campus can send to this phone.</Text><PreferenceRow label="Allow notifications" detail={loadingNotificationPreferences ? 'Loading settings…' : savingNotificationPreferences ? 'Saving…' : notificationPreferences.allow_push ? 'Push alerts are enabled' : 'Push alerts are off'} value={notificationPreferences.allow_push} disabled={loadingNotificationPreferences || savingNotificationPreferences} onValueChange={(enabled) => void updateNotificationPreferences({ ...notificationPreferences, allow_push: enabled })} /><PreferenceRow label="Campus announcements" detail="Admin updates and campus news" value={notificationPreferences.announcements} disabled={!notificationPreferences.allow_push || loadingNotificationPreferences || savingNotificationPreferences} onValueChange={(enabled) => void updateNotificationPreferences({ ...notificationPreferences, announcements: enabled })} /><PreferenceRow label="Discussion messages" detail="New messages in your rooms" value={notificationPreferences.discussion_messages} disabled={!notificationPreferences.allow_push || loadingNotificationPreferences || savingNotificationPreferences} onValueChange={(enabled) => void updateNotificationPreferences({ ...notificationPreferences, discussion_messages: enabled })} /></View> : null}
    <View style={styles.card}><Text style={styles.cardTitle}>Support</Text><Text style={styles.themeDetail}>Write a complaint or describe a problem to the admin.</Text><Pressable accessibilityRole="button" onPress={() => setSupportOpen(true)} style={styles.supportButton}><Text style={styles.supportButtonText}>Contact support</Text></Pressable></View>
    {user?.role === 'admin' ? <Pressable onPress={() => router.push('/admin')} style={styles.admin}><Text style={styles.adminText}>Open admin tools</Text></Pressable> : null}
    <Pressable accessibilityRole="button" disabled={checkingUpdates} onPress={() => void checkForUpdates()} style={[styles.updatePanel, checkingUpdates && { opacity: 0.65 }]}><View style={styles.updateIcon}><Text style={styles.updateIconText}>↻</Text></View><View style={{ flex: 1 }}><Text style={styles.updateTitle}>{checkingUpdates ? 'Checking for updates…' : 'App updates'}</Text><Text style={styles.updateDetail}>Version {Constants.expoConfig?.version || '1.0.2'} · Tap to check for the latest version</Text></View><Text style={styles.updateArrow}>›</Text></Pressable>
    <Pressable onPress={signOut} style={styles.signOut}><Text style={styles.signOutText}>Sign out</Text></Pressable>
    <Modal visible={supportOpen} transparent animationType="fade" onRequestClose={() => setSupportOpen(false)}><View style={styles.overlay}><View style={styles.modal}><Text style={styles.cardTitle}>Contact support</Text><Text style={styles.photoDescription}>Write your complaint below. The admin will be able to review it.</Text><TextInput value={complaint} onChangeText={setComplaint} multiline maxLength={5000} placeholder="Describe the issue or tell us what happened…" placeholderTextColor={colors.textSoft} style={[styles.input, { minHeight: 130, textAlignVertical: 'top' }]} /><Text style={styles.complaintCount}>{complaint.length}/5000</Text><FancyButton label="Send to admin" busy={sendingComplaint} disabled={!complaint.trim()} onPress={() => void submitComplaint()} style={{ marginTop: 10 }} /><Pressable disabled={sendingComplaint} onPress={() => setSupportOpen(false)} style={styles.photoCancel}><Text style={styles.email}>Cancel</Text></Pressable></View></View></Modal>
    <Modal visible={editing} transparent animationType="fade" onRequestClose={() => setEditing(false)}><View style={styles.overlay}><View style={styles.modal}><Text style={styles.cardTitle}>Edit profile</Text><Field label="Full name" value={name} onChangeText={setName} placeholder="e.g. Brian Muriiki" /><Field label="Campus" value={campus} onChangeText={setCampus} placeholder="Your campus" /><Field label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="e.g. 0712 345 678" /><FancyButton label="Save changes" busy={busy} onPress={() => void save()} style={{ marginTop: 18 }} /><Pressable onPress={() => setEditing(false)} style={{ alignItems: 'center', padding: 12 }}><Text style={styles.email}>Cancel</Text></Pressable></View></View></Modal>
    <Modal visible={photoMenuOpen} transparent animationType="fade" onRequestClose={() => setPhotoMenuOpen(false)}><View style={styles.overlay}><View style={styles.modal}><Text style={styles.cardTitle}>Profile picture</Text><Text style={styles.photoDescription}>{pictureUrl ? 'Choose whether to change or remove your current picture.' : 'Add a picture so people can recognize you around campus.'}</Text><Pressable disabled={busy} onPress={choosePhoto} style={styles.photoUpload}><Text style={styles.photoUploadText}>{pictureUrl ? 'Upload a new picture' : 'Upload picture'}</Text></Pressable>{pictureUrl ? <Pressable disabled={busy} onPress={() => { setPhotoMenuOpen(false); setDeletePhotoOpen(true); }} style={styles.photoDelete}><Text style={styles.photoDeleteText}>Delete picture</Text></Pressable> : null}<Pressable onPress={() => setPhotoMenuOpen(false)} style={styles.photoCancel}><Text style={styles.email}>Cancel</Text></Pressable></View></View></Modal>
    <Modal visible={deletePhotoOpen} transparent animationType="fade" onRequestClose={() => setDeletePhotoOpen(false)}><View style={styles.overlay}><View style={styles.modal}><Text style={styles.cardTitle}>Delete profile picture?</Text><Text style={styles.photoDescription}>Your picture will be removed from your profile. Your initials will appear until you upload another picture.</Text><FancyButton label="Delete picture" tone="danger" busy={busy} onPress={() => void deletePhoto()} style={{ marginTop: 8 }} /><Pressable disabled={busy} onPress={() => setDeletePhotoOpen(false)} style={styles.photoCancel}><Text style={styles.email}>Keep picture</Text></Pressable></View></View></Modal>

  </ScrollView></SafeAreaView>;
}
function Field({ label, ...props }: { label: string; value: string; onChangeText: (v: string) => void; keyboardType?: 'phone-pad'; placeholder: string }) { const colors = useAppColors(); const styles = createStyles(colors); return <View style={{ marginTop: 13 }}><Text style={styles.fieldLabel}>{label}</Text><TextInput {...props} placeholderTextColor={colors.textSoft} style={styles.input} /></View>; }
function Info({ label, value }: { label: string; value?: string | number | null }) { const colors = useAppColors(); const styles = createStyles(colors); return <View style={styles.info}><Text style={styles.infoLabel}>{label}</Text><Text style={styles.infoValue}>{value || 'Not provided'}</Text></View>; }
function PreferenceRow({ label, detail, value, disabled, onValueChange }: { label: string; detail: string; value: boolean; disabled: boolean; onValueChange: (value: boolean) => void }) { const colors = useAppColors(); const styles = createStyles(colors); return <View style={styles.preferenceRow}><View style={{ flex: 1 }}><Text style={styles.preferenceLabel}>{label}</Text><Text style={styles.preferenceDetail}>{detail}</Text></View><Switch value={value} disabled={disabled} onValueChange={onValueChange} trackColor={{ false: colors.border, true: colors.sage }} thumbColor={value ? colors.yellow : colors.surfaceRaised} accessibilityLabel={label} /></View>; }
function createStyles(colors: AppColors) { return StyleSheet.create({ screen: { flex: 1, backgroundColor: colors.surface }, content: { paddingHorizontal: 22, paddingTop: 30, paddingBottom: 24, gap: 15 }, eyebrow: { color: colors.textSoft, fontFamily: FONTS.bodyMedium, letterSpacing: 1.2, fontSize: 11 }, title: { color: colors.navy, fontFamily: FONTS.display, fontSize: 30, marginTop: -8 }, card: { backgroundColor: colors.surfaceRaised, borderRadius: 18, borderColor: colors.border, borderWidth: 1, padding: 18 }, top: { flexDirection: 'row', alignItems: 'center', gap: 12 }, avatar: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.yellowWash, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, avatarImage: { width: 58, height: 58 }, avatarText: { color: colors.navy, fontFamily: FONTS.display, fontSize: 24 }, name: { color: colors.navy, fontFamily: FONTS.display, fontSize: 19 }, email: { color: colors.textSoft, fontFamily: FONTS.body, marginTop: 2, fontSize: 12 }, detail: { color: colors.textSoft, fontFamily: FONTS.bodyMedium, marginTop: 12 }, editText: { color: colors.navy, fontFamily: FONTS.bodyMedium, fontSize: 13, marginTop: 4 }, editButton: { padding: 8 }, cardTitle: { color: colors.navy, fontFamily: FONTS.display, fontSize: 16, marginBottom: 9 }, info: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, paddingVertical: 9, borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth }, infoLabel: { color: colors.textSoft, fontFamily: FONTS.body, fontSize: 13 }, infoValue: { color: colors.navy, fontFamily: FONTS.bodyMedium, fontSize: 13, maxWidth: '58%', textAlign: 'right' }, themeRow: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderWidth: 1, borderRadius: 16, padding: 16 }, themeDetail: { color: colors.textSoft, fontFamily: FONTS.body, fontSize: 12, marginTop: -5 }, preferenceRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }, preferenceLabel: { color: colors.navy, fontFamily: FONTS.bodyMedium, fontSize: 14 }, preferenceDetail: { color: colors.textSoft, fontFamily: FONTS.body, fontSize: 11, marginTop: 3 }, supportButton: { alignSelf: 'flex-start', backgroundColor: colors.action, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, marginTop: 13 }, supportButtonText: { color: '#fff', fontFamily: FONTS.bodyMedium, fontSize: 13 }, complaintCount: { color: colors.textSoft, fontFamily: FONTS.body, fontSize: 11, textAlign: 'right', marginTop: 4 }, updatePanel: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surfaceRaised, borderRadius: 16, padding: 15, borderLeftWidth: 4, borderLeftColor: colors.yellow }, updateIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: colors.yellowWash, alignItems: 'center', justifyContent: 'center' }, updateIconText: { color: colors.navy, fontSize: 25, fontWeight: '600' }, updateTitle: { color: colors.navy, fontFamily: FONTS.bodyMedium, fontSize: 14 }, updateDetail: { color: colors.textSoft, fontFamily: FONTS.body, fontSize: 11, marginTop: 4, lineHeight: 15 }, updateArrow: { color: colors.textSoft, fontSize: 24 }, signOut: { padding: 15, alignItems: 'center' }, signOutText: { color: colors.danger, fontFamily: FONTS.bodyMedium, fontSize: 15 }, admin: { backgroundColor: colors.yellowWash, padding: 14, borderRadius: 12, alignItems: 'center' }, adminText: { color: colors.navy, fontFamily: FONTS.bodyMedium }, overlay: { flex: 1, justifyContent: 'center', padding: 22, backgroundColor: '#0007' }, photoDescription: { color: colors.textSoft, fontFamily: FONTS.body, fontSize: 14, lineHeight: 21, marginBottom: 10 }, photoUpload: { backgroundColor: colors.yellowWash, borderColor: colors.border, borderWidth: 1, borderRadius: 12, alignItems: 'center', padding: 14, marginTop: 8 }, photoUploadText: { color: colors.navy, fontFamily: FONTS.bodyMedium, fontSize: 14 }, photoDelete: { borderColor: colors.danger, borderWidth: 1, borderRadius: 12, alignItems: 'center', padding: 13, marginTop: 10 }, photoDeleteText: { color: colors.danger, fontFamily: FONTS.bodyMedium, fontSize: 14 }, photoDeleteConfirm: { backgroundColor: colors.danger, borderRadius: 12, alignItems: 'center', padding: 14, marginTop: 8 }, photoDeleteConfirmText: { color: '#fff', fontFamily: FONTS.bodyMedium, fontSize: 14 }, photoCancel: { alignItems: 'center', padding: 12, marginTop: 2 }, modal: { backgroundColor: colors.surface, borderRadius: 18, padding: 20, width: '100%', maxWidth: 460, alignSelf: 'center' }, fieldLabel: { color: colors.navy, fontFamily: FONTS.bodyMedium, fontSize: 13, marginBottom: 5 }, input: { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderWidth: 1, borderRadius: 11, padding: 12, color: colors.navy, fontFamily: FONTS.body }, save: { backgroundColor: colors.action, borderRadius: 11, alignItems: 'center', padding: 13, marginTop: 18 }, saveText: { color: '#fff', fontFamily: FONTS.bodyMedium } }); }
