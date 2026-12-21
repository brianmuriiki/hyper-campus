import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { useAppColors } from '@/components/useAppColors';
import { ActionButton, AuthFrame, Field, InlineLink } from '@/components/AuthUI';
import { KeyboardScreen } from '@/components/KeyboardScreen';
import { useAuthStore, isProfileComplete } from '@/src/store/auth';
import { isOnboardingPending } from '@/src/onboarding';

export default function LoginScreen() {
  const colors = useAppColors();
  const login = useAuthStore((s) => s.login); const loginWithGoogle = useAuthStore((s) => s.loginWithGoogle);
  const [identifier, setIdentifier] = useState(''); const [password, setPassword] = useState(''); const [busy, setBusy] = useState(false);
  const routeAfterAuth = async () => { const user = useAuthStore.getState().user; router.replace(!isProfileComplete(user) ? '/complete-profile' : user && await isOnboardingPending(user.id) ? '/getting-started' : '/(tabs)'); };
  const submit = async () => { if (!identifier.trim() || !password) return Alert.alert('Missing details', 'Enter your email and password.'); setBusy(true); try { await login({ identifier: identifier.trim(), password }); await routeAfterAuth(); } catch (e) { Alert.alert('Sign in failed', e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); } };
  const google = async () => { setBusy(true); try { await loginWithGoogle(); await routeAfterAuth(); } catch (e) { Alert.alert('Google sign-in failed', e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); } };
  return <KeyboardScreen><AuthFrame title="Welcome back" subtitle="Sign in to pick up where your campus life left off."><Field label="Email or student email" value={identifier} onChangeText={setIdentifier} keyboardType="email-address" textContentType="username" returnKeyType="next" placeholder="you@example.com" /><Field label="Password" value={password} onChangeText={setPassword} secureTextEntry textContentType="password" returnKeyType="go" onSubmitEditing={() => void submit()} placeholder="Your password" /><ActionButton label="Sign in" busy={busy} onPress={() => void submit()} /><Text style={{ textAlign: 'center', color: colors.textSoft, marginTop: 20 }}>or</Text><ActionButton label="Continue with Google" secondary busy={busy} onPress={() => void google()} /><Text style={{ textAlign: 'center', color: colors.textSoft, marginTop: 22 }}>New to Hyper Campus?</Text><InlineLink onPress={() => router.push('/register')}>Create an account</InlineLink></AuthFrame></KeyboardScreen>;
}
