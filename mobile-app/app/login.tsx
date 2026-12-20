import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { ActionButton, AuthFrame, Field, InlineLink } from '@/components/AuthUI';
import { useAuthStore, isProfileComplete } from '@/src/store/auth';

export default function LoginScreen() {
  const login = useAuthStore((s) => s.login); const loginWithGoogle = useAuthStore((s) => s.loginWithGoogle);
  const [identifier, setIdentifier] = useState(''); const [password, setPassword] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async () => { if (!identifier.trim() || !password) return Alert.alert('Missing details', 'Enter your email and password.'); setBusy(true); try { await login({ identifier: identifier.trim(), password }); router.replace(isProfileComplete(useAuthStore.getState().user) ? '/(tabs)' : '/complete-profile'); } catch (e) { Alert.alert('Sign in failed', e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); } };
  const google = async () => { setBusy(true); try { await loginWithGoogle(); router.replace(isProfileComplete(useAuthStore.getState().user) ? '/(tabs)' : '/complete-profile'); } catch (e) { Alert.alert('Google sign-in failed', e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); } };
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled"><AuthFrame title="Welcome back" subtitle="Sign in to pick up where your campus life left off."><Field label="Email or student email" value={identifier} onChangeText={setIdentifier} keyboardType="email-address" textContentType="username" placeholder="you@example.com" /><Field label="Password" value={password} onChangeText={setPassword} secureTextEntry textContentType="password" placeholder="Your password" /><ActionButton label="Sign in" busy={busy} onPress={() => void submit()} /><Text style={{ textAlign: 'center', color: '#55597A', marginTop: 20 }}>or</Text><ActionButton label="Continue with Google" secondary busy={busy} onPress={() => void google()} /><Text style={{ textAlign: 'center', color: '#55597A', marginTop: 22 }}>New to Hyper Campus?</Text><InlineLink onPress={() => router.push('/register')}>Create an account</InlineLink></AuthFrame></ScrollView></KeyboardAvoidingView>;
}
