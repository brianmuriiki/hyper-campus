import { Tabs } from 'expo-router';
import { COLORS } from '@/constants/theme';
import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useAuthStore, isProfileComplete } from '@/src/store/auth';

export default function TabLayout() {
  const { ready, user } = useAuthStore();
  if (!ready) return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.surface }}><ActivityIndicator color={COLORS.navy} /></View>;
  if (!user) return <Redirect href="/login" />;
  if (!isProfileComplete(user)) return <Redirect href="/complete-profile" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.navy,
        tabBarInactiveTintColor: COLORS.textSoft,
        tabBarStyle: { backgroundColor: COLORS.surfaceRaised, borderTopColor: COLORS.border },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Repository' }}
      />
      <Tabs.Screen name="chat" options={{ title: 'Hyper-Chat' }} />
      <Tabs.Screen name="discussion" options={{ title: 'Discussion' }} />
      <Tabs.Screen name="analysis" options={{ title: 'Analysis' }} />
      <Tabs.Screen name="notifications" options={{ title: 'Updates' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
