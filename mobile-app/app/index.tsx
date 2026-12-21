import { useAppColors } from '@/components/useAppColors';
import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuthStore, isProfileComplete } from '@/src/store/auth';
import { isOnboardingPending } from '@/src/onboarding';

export default function IndexRoute() {
  const colors = useAppColors();
  const { ready, user } = useAuthStore();
  const [onboardingPending, setOnboardingPending] = useState<boolean | null>(null);
  useEffect(() => {
    let active = true;
    if (!ready || !user || !isProfileComplete(user)) { setOnboardingPending(null); return () => { active = false; }; }
    void isOnboardingPending(user.id).then((pending) => { if (active) setOnboardingPending(pending); });
    return () => { active = false; };
  }, [ready, user]);
  if (!ready) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}><ActivityIndicator color={colors.navy} /></View>;
  if (!user) return <Redirect href="/login" />;
  if (!isProfileComplete(user)) return <Redirect href="/complete-profile" />;
  if (onboardingPending === null) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}><ActivityIndicator color={colors.navy} /></View>;
  if (onboardingPending) return <Redirect href="/getting-started" />;
  return <Redirect href="/(tabs)" />;
}
