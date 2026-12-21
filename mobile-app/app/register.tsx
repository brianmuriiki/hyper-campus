import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { ActionButton, AuthFrame, Field, InlineLink } from '@/components/AuthUI';
import { KeyboardScreen } from '@/components/KeyboardScreen';
import { useAuthStore, isProfileComplete } from '@/src/store/auth';
import { isValidEmail, isValidPhoneNumber, normalizePhoneNumber } from '@/src/validation';
import { isOnboardingPending } from '@/src/onboarding';

const initial = { name: '', email: '', studentEmail: '', campus: '', admissionNumber: '', yearOfStudy: '', course: '', phoneNumber: '', idNumber: '', password: '' };
export default function RegisterScreen() {
  const register = useAuthStore((s) => s.register); const loginWithGoogle = useAuthStore((s) => s.loginWithGoogle); const [form, setForm] = useState(initial); const [busy, setBusy] = useState(false);
  const update = (key: keyof typeof initial, value: string) => setForm((old) => ({ ...old, [key]: value }));
  const submit = async () => {
    if (Object.entries(form).some(([key, value]) => key !== 'studentEmail' && !value.trim())) return Alert.alert('Complete your details', 'Please fill in each required field.');
    if (form.password.length < 8) return Alert.alert('Password is too short', 'Use at least 8 characters.');
    if (!isValidEmail(form.email)) return Alert.alert('Check your email address', 'Enter an email with a valid domain, such as name@gmail.com.');
    if (form.studentEmail.trim() && !isValidEmail(form.studentEmail)) return Alert.alert('Check your student email', 'Enter a valid student email address with a valid domain.');
    if (!isValidPhoneNumber(form.phoneNumber)) return Alert.alert('Check your phone number', 'Enter 10 to 14 digits. You can include a leading +, spaces, or hyphens.');
    if (!/^[1-8]$/.test(form.yearOfStudy)) return Alert.alert('Check your year of study', 'Enter a year from 1 to 8.');
    setBusy(true);
    try { await register({ ...form, email: form.email.trim().toLowerCase(), studentEmail: form.studentEmail.trim().toLowerCase(), phoneNumber: normalizePhoneNumber(form.phoneNumber), yearOfStudy: Number(form.yearOfStudy) }); router.replace('/getting-started'); }
    catch (e) { Alert.alert('Account creation failed', e instanceof Error ? e.message : 'Please try again.'); }
    finally { setBusy(false); }
  };
  const google = async () => { setBusy(true); try { await loginWithGoogle(); const user = useAuthStore.getState().user; router.replace(!isProfileComplete(user) ? '/complete-profile' : user && await isOnboardingPending(user.id) ? '/getting-started' : '/(tabs)'); } catch (e) { Alert.alert('Google sign-in failed', e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); } };
  return <KeyboardScreen><AuthFrame title="Join your campus" subtitle="Create your account with your student details. You can sign in with either email address later.">
    <ActionButton label="Continue with Google" secondary busy={busy} onPress={() => void google()} />
    <Field label="Full name" value={form.name} onChangeText={(v) => update('name', v)} autoCapitalize="words" textContentType="name" placeholder="Your full name" />
    <Field label="Email address" value={form.email} onChangeText={(v) => update('email', v)} keyboardType="email-address" textContentType="emailAddress" placeholder="you@example.com" />
    <Field label="Student email (optional)" value={form.studentEmail} onChangeText={(v) => update('studentEmail', v)} keyboardType="email-address" placeholder="student@campus.edu" />
    <Field label="Campus" value={form.campus} onChangeText={(v) => update('campus', v)} placeholder="Your campus" />
    <Field label="Admission number" value={form.admissionNumber} onChangeText={(v) => update('admissionNumber', v)} placeholder="Admission number" />
    <Field label="Year of study (1–8)" value={form.yearOfStudy} onChangeText={(v) => update('yearOfStudy', v)} keyboardType="number-pad" placeholder="1" />
    <Field label="Course" value={form.course} onChangeText={(v) => update('course', v)} placeholder="Your course" />
    <Field label="Phone number" value={form.phoneNumber} onChangeText={(v) => update('phoneNumber', v)} keyboardType="phone-pad" textContentType="telephoneNumber" placeholder="Phone number" />
    <Field label="ID number" value={form.idNumber} onChangeText={(v) => update('idNumber', v)} keyboardType="number-pad" placeholder="ID number" />
    <Field label="Password (8+ characters)" value={form.password} onChangeText={(v) => update('password', v)} secureTextEntry textContentType="newPassword" placeholder="Create a password" />
    <ActionButton label="Create account" busy={busy} onPress={() => void submit()} />
    <InlineLink onPress={() => router.replace('/login')}>Already have an account? Sign in</InlineLink>
  </AuthFrame></KeyboardScreen>;
}
