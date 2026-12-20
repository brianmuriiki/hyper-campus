import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { ActionButton, AuthFrame, Field } from '@/components/AuthUI';
import { useAuthStore } from '@/src/store/auth';
import { isValidPhoneNumber, normalizePhoneNumber } from '@/src/validation';

export default function CompleteProfileScreen() {
  const user = useAuthStore((s) => s.user); const updateProfile = useAuthStore((s) => s.updateProfile);
  const [campus, setCampus] = useState(user?.campus || ''); const [admissionNumber, setAdmission] = useState(user?.admission_number || ''); const [yearOfStudy, setYear] = useState(String(user?.year_of_study || '')); const [course, setCourse] = useState(user?.course || ''); const [phoneNumber, setPhone] = useState(user?.phone_number || ''); const [idNumber, setId] = useState(user?.id_number || ''); const [busy, setBusy] = useState(false);
  const submit = async () => { if (![campus, admissionNumber, yearOfStudy, course, phoneNumber, idNumber].every((v) => v.trim())) return Alert.alert('Complete your profile', 'Please fill in all student details.'); if (!isValidPhoneNumber(phoneNumber)) return Alert.alert('Check your phone number', 'Enter 10 to 14 digits. You can include a leading +, spaces, or hyphens.'); if (!/^[1-8]$/.test(yearOfStudy)) return Alert.alert('Check your year of study', 'Enter a year from 1 to 8.'); setBusy(true); try { await updateProfile({ campus, admissionNumber, yearOfStudy: Number(yearOfStudy), course, phoneNumber: normalizePhoneNumber(phoneNumber), idNumber }); router.replace('/(tabs)'); } catch (e) { Alert.alert('Could not save profile', e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); } };
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView keyboardShouldPersistTaps="handled"><AuthFrame title="Finish your profile" subtitle="Add the student details needed to use your campus community.">
    <Field label="Campus" value={campus} onChangeText={setCampus} placeholder="Your campus" /><Field label="Admission number" value={admissionNumber} onChangeText={setAdmission} placeholder="Admission number" /><Field label="Year of study (1–8)" value={yearOfStudy} onChangeText={setYear} keyboardType="number-pad" placeholder="1" /><Field label="Course" value={course} onChangeText={setCourse} placeholder="Your course" /><Field label="Phone number" value={phoneNumber} onChangeText={setPhone} keyboardType="phone-pad" placeholder="Phone number" /><Field label="ID number" value={idNumber} onChangeText={setId} keyboardType="number-pad" placeholder="ID number" /><ActionButton label="Save and continue" busy={busy} onPress={() => void submit()} />
  </AuthFrame></ScrollView></KeyboardAvoidingView>;
}
