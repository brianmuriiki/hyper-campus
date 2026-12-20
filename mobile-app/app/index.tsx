import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuthStore, isProfileComplete } from '@/src/store/auth';
import { COLORS } from '@/constants/theme';

export default function IndexRoute() {
  const { ready, user } = useAuthStore();
  if (!ready) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.surface }}><ActivityIndicator color={COLORS.navy} /></View>;
  if (!user) return <Redirect href="/login" />;
  if (!isProfileComplete(user)) return <Redirect href="/complete-profile" />;
  return <Redirect href="/(tabs)" />;
}
