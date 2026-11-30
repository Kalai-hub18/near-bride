import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, DevBanner, Field, s } from '../components/ui';
import { DEV_MODE } from '../services/api';
import { useApp } from '../context/AppContext';
import { colors, spacing } from '../theme';

export default function Login() {
  const router = useRouter();
  const { signIn, locality } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const e: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Enter a valid email.';
    if (password.length < 6) e.password = 'Password must be at least 6 characters.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/');
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Login failed.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: spacing.xl }} keyboardShouldPersistTaps="handled">
          <Text style={[s.h1, { marginTop: spacing.xl }]}>Welcome back</Text>
          <Text style={[s.muted, { marginBottom: spacing.xl }]}>Log in to find specialists near you.</Text>
          {DEV_MODE && (
            <View style={{ marginBottom: spacing.lg }}>
              <DevBanner text="Development mode: accounts are stored on this device only. Not secure; Supabase auth is not connected." />
            </View>
          )}
          {DEV_MODE && <Text style={[s.muted, { marginBottom: spacing.md, fontSize: 12 }]}>Try the admin tools: admin@nearbride.app / admin123 (demo only).</Text>}
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" error={errors.email} />
          <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry error={errors.password} />
          {errors.form ? <Text style={{ color: colors.danger, marginBottom: 12 }}>{errors.form}</Text> : null}
          <Button title="Log In" onPress={submit} loading={busy} />
          <Text style={[s.muted, { textAlign: 'center', marginTop: spacing.lg }]}>
            New here?{' '}
            <Text style={{ color: colors.maroon, fontWeight: '700' }} onPress={() => router.replace('/register')}>
              Create an account
            </Text>
          </Text>
          <Text style={[s.muted, { textAlign: 'center', marginTop: spacing.md }]}>
            Phone sign-in will be available once an SMS provider is configured.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
