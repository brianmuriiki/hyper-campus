import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { COLORS, FONTS } from '@/constants/theme';
import { Redirect } from 'expo-router';
import { ActivityIndicator, Platform, View, type ColorValue } from 'react-native';
import { useAuthStore, isProfileComplete } from '@/src/store/auth';

const tabIcons = {
  repository: { ios: 'books.vertical.fill', android: 'menu_book', web: 'menu_book' },
  chat: { ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' },
  discussion: { ios: 'bubble.left.and.bubble.right.fill', android: 'forum', web: 'forum' },
  analysis: { ios: 'chart.bar.fill', android: 'bar_chart', web: 'bar_chart' },
  updates: { ios: 'bell.fill', android: 'notifications', web: 'notifications' },
  profile: { ios: 'person.crop.circle.fill', android: 'person', web: 'person' },
} as const;

function TabIcon({ name, color, size, focused }: { name: keyof typeof tabIcons; color: ColorValue; size: number; focused: boolean }) {
  return <SymbolView name={tabIcons[name]} size={size} tintColor={color} weight={focused ? 'semibold' : 'regular'} />;
}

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
        tabBarShowLabel: true,
        tabBarLabelStyle: { fontFamily: FONTS.bodyMedium, fontSize: 10, marginTop: 1 },
        tabBarItemStyle: { minWidth: 50, paddingHorizontal: 0 },
        tabBarStyle: {
          backgroundColor: COLORS.surfaceRaised,
          borderTopColor: COLORS.border,
          height: Platform.OS === 'ios' ? 67 : 62,
          paddingTop: 5,
          paddingBottom: Platform.OS === 'ios' ? 8 : 5,
          elevation: 0,
          shadowOpacity: 0,
        },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Repository', tabBarIcon: ({ color, size, focused }) => <TabIcon name="repository" color={color} size={size} focused={focused} /> }} />
      <Tabs.Screen name="chat" options={{ title: 'Hyper-Chat', tabBarIcon: ({ color, size, focused }) => <TabIcon name="chat" color={color} size={size} focused={focused} /> }} />
      <Tabs.Screen name="discussion" options={{ title: 'Discussion', tabBarIcon: ({ color, size, focused }) => <TabIcon name="discussion" color={color} size={size} focused={focused} /> }} />
      <Tabs.Screen name="analysis" options={{ title: 'Analysis', tabBarIcon: ({ color, size, focused }) => <TabIcon name="analysis" color={color} size={size} focused={focused} /> }} />
      <Tabs.Screen name="notifications" options={{ title: 'Updates', tabBarIcon: ({ color, size, focused }) => <TabIcon name="updates" color={color} size={size} focused={focused} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color, size, focused }) => <TabIcon name="profile" color={color} size={size} focused={focused} /> }} />
    </Tabs>
  );
}
