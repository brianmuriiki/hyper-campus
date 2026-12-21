import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { apiRequest } from '@/src/api/client';

export type NotificationPreferences = {
  allow_push: boolean;
  announcements: boolean;
  discussion_messages: boolean;
};

export async function requestAndRegisterPushNotifications() {
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') throw new Error('Push notifications are available in the Android and iOS apps.');
  const Notifications = await import('expo-notifications');
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync('default', { name: 'Campus updates', importance: Notifications.AndroidImportance.HIGH, vibrationPattern: [0, 250, 180, 250], lightColor: '#E5B94F' });
  let permission = await Notifications.getPermissionsAsync();
  if (permission.status !== 'granted') permission = await Notifications.requestPermissionsAsync();
  if (permission.status !== 'granted') throw new Error('Notification permission is off. Turn it on in your phone settings, then try again.');
  const projectId = Constants.easConfig?.projectId || Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) throw new Error('Push notification setup is missing the Expo project ID.');
  const result = await Notifications.getExpoPushTokenAsync({ projectId });
  await apiRequest('/notifications/devices', { method: 'POST', body: JSON.stringify({ token: result.data, platform: Platform.OS }) });
}
