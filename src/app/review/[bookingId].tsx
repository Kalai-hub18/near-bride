import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, EmptyState, Field, s } from '../../components/ui';
import { Stars } from '../../components/Stars';
import { useApp } from '../../context/AppContext';
import { getBooking } from '../../services/api';
import { addReview, getReviewForBooking } from '../../services/admin';
import type { Booking, Review } from '../../services/types';
import { colors, spacing } from '../../theme';

export default function WriteReview() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const router = useRouter();
  const { user } = useApp();
  const [booking, setBooking] = useState<Booking | null | undefined>(undefined);
  const [existing, setExisting] = useState<Review | undefined>();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    getBooking(bookingId).then((b) => setBooking(b ?? null)).catch(() => setBooking(null));
    getReviewForBooking(bookingId).then(setExisting);
  }, [bookingId]);

  const back = (
    <Pressable onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
      <MaterialCommunityIcons name="chevron-left" size={24} color={colors.maroon} />
      <Text style={{ color: colors.maroon, fontWeight: '600' }}>Back</Text>
    </Pressable>
  );

  if (booking === undefined) return <SafeAreaView style={{ flex: 1, padding: spacing.xl }}><Text style={s.muted}>Loading…</Text></SafeAreaView>;
  if (booking === null || !user || booking.customerId !== user.id) {
    return <SafeAreaView style={{ flex: 1, padding: spacing.lg }}>{back}<EmptyState icon="alert-circle-outline" title="Booking not found" /></SafeAreaView>;
  }

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      await addReview(user, booking.id, rating, comment);
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save your review.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg }} keyboardShouldPersistTaps="handled">
          {back}
          <Text style={s.h1}>Rate your experience</Text>
          <Text style={[s.muted, { marginBottom: spacing.lg }]}>{booking.providerName} · {booking.serviceTitle} · {booking.date}</Text>

          {done || existing ? (
            <View>
              <Stars value={existing?.rating ?? rating} size={28} />
              <Text style={{ color: colors.success, fontWeight: '700', marginVertical: spacing.md }}>
                {done ? 'Thank you. Your review is live on their profile.' : 'You already reviewed this booking.'}
              </Text>
              {existing?.comment ? <Text style={s.muted}>{existing.comment}</Text> : null}
              <Button title="Done" onPress={() => router.back()} style={{ marginTop: spacing.lg }} />
            </View>
          ) : booking.status !== 'completed' ? (
            <EmptyState icon="clock-outline" title="Not yet" body="You can review once the specialist marks the service completed." />
          ) : (
            <>
              <Stars value={rating} onChange={setRating} size={36} />
              <View style={{ height: spacing.lg }} />
              <Field label="Your review (optional)" value={comment} onChangeText={setComment} multiline maxLength={500}
                placeholder="What went well? Punctuality, skill, hygiene, value…" style={{ minHeight: 100, textAlignVertical: 'top' }} />
              {error ? <Text style={{ color: colors.danger, marginBottom: 12 }}>{error}</Text> : null}
              <Button title="Submit review" onPress={submit} loading={busy} disabled={rating === 0} />
              <Text style={[s.muted, { marginTop: spacing.md }]}>Reviews are public and cannot be edited. Had a problem instead? Use “Report a problem” on the booking.</Text>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
