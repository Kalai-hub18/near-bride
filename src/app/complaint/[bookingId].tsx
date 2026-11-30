import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, EmptyState, Field, s } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { getBooking } from '../../services/api';
import { COMPLAINT_REASONS, fileComplaint } from '../../services/admin';
import type { Booking } from '../../services/types';
import { colors, spacing } from '../../theme';

export default function ReportProblem() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const router = useRouter();
  const { user } = useApp();
  const [booking, setBooking] = useState<Booking | null | undefined>(undefined);
  const [reason, setReason] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    getBooking(bookingId).then((b) => setBooking(b ?? null)).catch(() => setBooking(null));
  }, [bookingId]);

  const back = (
    <Pressable onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
      <MaterialCommunityIcons name="chevron-left" size={24} color={colors.maroon} />
      <Text style={{ color: colors.maroon, fontWeight: '600' }}>Back</Text>
    </Pressable>
  );

  if (booking === undefined) return <SafeAreaView style={{ flex: 1, padding: spacing.xl }}><Text style={s.muted}>Loading…</Text></SafeAreaView>;
  if (booking === null || !user) {
    return <SafeAreaView style={{ flex: 1, padding: spacing.lg }}>{back}<EmptyState icon="alert-circle-outline" title="Booking not found" /></SafeAreaView>;
  }

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      await fileComplaint(user, booking.id, reason, text);
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send your report.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg }} keyboardShouldPersistTaps="handled">
          {back}
          <Text style={s.h1}>Report a problem</Text>
          <Text style={[s.muted, { marginBottom: spacing.lg }]}>
            {booking.serviceTitle} · {booking.date} · {user.id === booking.customerId ? booking.providerName : booking.customerName}
          </Text>
          {done ? (
            <View>
              <Text style={{ color: colors.success, fontWeight: '700', marginBottom: spacing.md }}>
                Sent. The NearBride team will review it and you will get a notification with the outcome.
              </Text>
              <Button title="Done" onPress={() => router.back()} />
            </View>
          ) : (
            <>
              <Text style={s.label}>What went wrong?</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, marginBottom: spacing.lg }}>
                {COMPLAINT_REASONS.map((r) => <Chip key={r} label={r} active={reason === r} onPress={() => setReason(r)} />)}
              </View>
              <Field label="Tell us what happened" value={text} onChangeText={setText} multiline maxLength={1000}
                placeholder="Include what happened and when." style={{ minHeight: 120, textAlignVertical: 'top' }} />
              {error ? <Text style={{ color: colors.danger, marginBottom: 12 }}>{error}</Text> : null}
              <Button title="Send report" onPress={submit} loading={busy} disabled={!reason} />
              <Text style={[s.muted, { marginTop: spacing.md }]}>In an emergency, contact local emergency services first. Reports are not monitored in real time.</Text>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
