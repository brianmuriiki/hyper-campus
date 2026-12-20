import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { FONTS } from '@/constants/theme';
import { useAppColors } from '@/components/useAppColors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Redirect } from 'expo-router';
import { ActivityIndicator, Platform, View, useWindowDimensions, type ColorValue } from 'react-native';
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
  const { ready, user } = useAuthStore(); const colors = useAppColors(); const insets = useSafeAreaInsets(); const { width } = useWindowDimensions(); const showLabels = width >= 390;
  if (!ready) return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.surface }}><ActivityIndicator color={colors.navy} /></View>;
  if (!user) return <Redirect href="/login" />;
  if (!isProfileComplete(user)) return <Redirect href="/complete-profile" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.navy,
        tabBarInactiveTintColor: colors.textSoft,
        tabBarShowLabel: showLabels,
        tabBarLabelStyle: { fontFamily: FONTS.bodyMedium, fontSize: 10, marginTop: 1 },
        tabBarItemStyle: { minWidth: 50, paddingHorizontal: 0 },
        tabBarStyle: {
          backgroundColor: colors.surfaceRaised,
          borderTopColor: colors.border,
          height: (Platform.OS === 'ios' ? (showLabels ? 58 : 50) : (showLabels ? 54 : 46)) + insets.bottom,
          paddingTop: showLabels ? 5 : 8,
          paddingBottom: (Platform.OS === 'ios' ? 8 : 5) + insets.bottom,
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
