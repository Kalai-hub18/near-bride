import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, DevBanner, Field, s } from '../components/ui';
import { DEV_MODE } from '../services/api';
import { useApp } from '../context/AppContext';
import { colors, spacing } from '../theme';

export default function Register() {
  const router = useRouter();
  const { signUp } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState<'customer' | 'provider'>('customer');

  const submit = async () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Enter a valid email.';
    if (password.length < 6) e.password = 'Use at least 6 characters.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await signUp(name.trim(), email.trim(), password, role);
      router.replace(role === 'provider' ? '/dashboard' : '/location');
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Registration failed.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: spacing.xl }} keyboardShouldPersistTaps="handled">
          <Text style={[s.h1, { marginTop: spacing.xl }]}>Create account</Text>
          <Text style={[s.muted, { marginBottom: spacing.xl }]}>Join NearBride as a customer.</Text>
          {DEV_MODE && (
            <View style={{ marginBottom: spacing.lg }}>
              <DevBanner text="Development mode: accounts are stored on this device only." />
            </View>
          )}
          <View style={{ flexDirection: 'row', marginBottom: spacing.lg }}>
            <Chip label="I'm a customer" active={role === 'customer'} onPress={() => setRole('customer')} />
            <Chip label="I'm a specialist" active={role === 'provider'} onPress={() => setRole('provider')} />
          </View>
          <Field label="Full name" value={name} onChangeText={setName} error={errors.name} />
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" error={errors.email} />
          <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry error={errors.password} />
          {errors.form ? <Text style={{ color: colors.danger, marginBottom: 12 }}>{errors.form}</Text> : null}
          <Button title="Create Account" onPress={submit} loading={busy} />
          <Text style={[s.muted, { textAlign: 'center', marginTop: spacing.lg }]}>
            Already registered?{' '}
            <Text style={{ color: colors.maroon, fontWeight: '700' }} onPress={() => router.replace('/login')}>
              Log in
            </Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
