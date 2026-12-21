import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { Page, PrimaryAction } from '@/components/FeatureUI';
import { useAppColors } from '@/components/useAppColors';
import { FONTS } from '@/constants/theme';
import { completeOnboarding, isOnboardingPending } from '@/src/onboarding';
import { isProfileComplete, useAuthStore } from '@/src/store/auth';

const guideItems = [
  { number: '01', title: 'Keep your study materials together', description: 'Add course units and upload notes or other learning materials in Repository. Your resources stay organized and easy to find.', label: 'Repository', icon: '▤' },
  { number: '02', title: 'Ask questions about your notes', description: 'Use Hyper-Chat to ask for explanations, summaries, and help understanding the material in your repository.', label: 'Hyper-Chat', icon: '✳' },
  { number: '03', title: 'Learn with your classmates', description: 'Join a Discussion room to ask questions, share ideas, and work through course topics with other students.', label: 'Discussion', icon: '◌' },
  { number: '04', title: 'Reflect on your study habits', description: 'Visit Analysis to review your study activity and see how your learning time is progressing.', label: 'Analysis', icon: '↗' },
];

export default function GettingStartedScreen() {
  const colors = useAppColors();
  const { ready, user } = useAuthStore();
  const [pending, setPending] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    if (!ready || !user || !isProfileComplete(user)) return () => { active = false; };
    void isOnboardingPending(user.id).then((result) => { if (active) setPending(result); });
    return () => { active = false; };
  }, [ready, user]);

  if (!ready) return <View style={[styles.loading, { backgroundColor: colors.surface }]}><ActivityIndicator color={colors.navy} /></View>;
  if (!user) return <Redirect href="/login" />;
  if (!isProfileComplete(user)) return <Redirect href="/complete-profile" />;
  if (pending === null) return <View style={[styles.loading, { backgroundColor: colors.surface }]}><ActivityIndicator color={colors.navy} /></View>;
  if (!pending) return <Redirect href="/(tabs)" />;

  const finish = async () => {
    await completeOnboarding(user.id);
    router.replace('/(tabs)');
  };

  return <Page eyebrow="YOUR CAMPUS LEARNING SPACE" title="Welcome to Hyper Campus" right={<Pressable accessibilityRole="button" onPress={() => void finish()} hitSlop={8}><Text style={[styles.skip, { color: colors.textSoft }]}>Skip</Text></Pressable>}>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      <Text style={[styles.intro, { color: colors.textSoft }]}>Your study resources, AI learning support, and student discussions come together here. Here’s a quick guide to getting started.</Text>
      {guideItems.map((item) => <View key={item.number} style={[styles.card, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}>
        <View style={styles.cardTop}>
          <View style={[styles.iconBox, { backgroundColor: colors.yellowWash }]}><Text style={[styles.icon, { color: colors.navy }]}>{item.icon}</Text></View>
          <Text style={[styles.number, { color: colors.textSoft }]}>{item.number}</Text>
        </View>
        <Text style={[styles.label, { color: colors.textSoft }]}>{item.label}</Text>
        <Text style={[styles.cardTitle, { color: colors.navy }]}>{item.title}</Text>
        <Text style={[styles.description, { color: colors.textSoft }]}>{item.description}</Text>
      </View>)}
      <View style={[styles.footer, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}>
        <Text style={[styles.footerTitle, { color: colors.navy }]}>Make it yours</Text>
        <Text style={[styles.description, { color: colors.textSoft }]}>Update your profile and check notifications for invites and important updates.</Text>
        <View style={styles.action}><PrimaryAction label="Go to my repository" onPress={() => void finish()} /></View>
      </View>
    </ScrollView>
  </Page>;
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { paddingBottom: 28 },
  skip: { fontFamily: FONTS.bodyMedium, fontSize: 13, paddingVertical: 8, paddingHorizontal: 4 },
  intro: { fontFamily: FONTS.body, fontSize: 15, lineHeight: 23, marginBottom: 18 },
  card: { borderWidth: 1, borderRadius: 18, padding: 18, marginBottom: 12 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  iconBox: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 21 },
  number: { fontFamily: FONTS.bodyMedium, fontSize: 12 },
  label: { fontFamily: FONTS.bodyMedium, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 5 },
  cardTitle: { fontFamily: FONTS.display, fontSize: 17, lineHeight: 23 },
  description: { fontFamily: FONTS.body, fontSize: 13, lineHeight: 20, marginTop: 6 },
  footer: { borderWidth: 1, borderRadius: 18, padding: 18, marginTop: 4 },
  footerTitle: { fontFamily: FONTS.display, fontSize: 17 },
  action: { marginTop: 16 },
});
