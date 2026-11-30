import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from './ui';
import { Stars } from './Stars';
import { allowedNext, updateBookingStatus } from '../services/api';
import { getReviewForBooking } from '../services/admin';
import type { Booking, BookingStatus, Review } from '../services/types';
import { colors, radius, spacing } from '../theme';

const REPORTABLE: BookingStatus[] = ['accepted', 'confirmed', 'in_progress', 'completed', 'cancelled'];

const LABEL: Record<BookingStatus, string> = {
  requested: 'Requested', accepted: 'Accepted', rejected: 'Rejected', confirmed: 'Confirmed',
  in_progress: 'In progress', completed: 'Completed', cancelled: 'Cancelled',
};
const TONE: Record<BookingStatus, string> = {
  requested: colors.gold, accepted: colors.success, rejected: colors.danger, confirmed: colors.success,
  in_progress: colors.maroon, completed: colors.muted, cancelled: colors.muted,
};
const ACTION: Record<BookingStatus, string> = {
  requested: '', accepted: 'Accept', rejected: 'Reject', confirmed: 'Confirm booking',
  in_progress: 'Start service', completed: 'Mark completed', cancelled: 'Cancel',
};

export function BookingCard({ booking: b, actor, onChanged }: { booking: Booking; actor: 'customer' | 'provider'; onChanged: () => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState<BookingStatus | null>(null);
  const [error, setError] = useState('');
  const [review, setReview] = useState<Review | undefined>();
  useEffect(() => {
    if (actor === 'customer' && b.status === 'completed') getReviewForBooking(b.id).then(setReview);
  }, [actor, b.id, b.status]);

  const act = async (to: BookingStatus) => {
    setBusy(to);
    setError('');
    try {
      await updateBookingStatus(b.id, actor, to);
      onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update this booking.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={{ backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, marginBottom: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontWeight: '700', color: colors.charcoal, flex: 1 }}>{b.startTime} – {b.endTime} · {b.date}</Text>
        <Text style={{ fontWeight: '800', color: TONE[b.status] }}>{LABEL[b.status]}</Text>
      </View>
      <Text style={{ color: colors.charcoal, marginTop: 2 }}>{b.serviceTitle}</Text>
      <Text style={{ color: colors.muted, fontSize: 13 }}>
        {actor === 'customer' ? b.providerName : `Customer: ${b.customerName}`} · {b.mode === 'home' ? b.address : 'Studio'}
      </Text>
      {b.notes ? <Text style={{ color: colors.muted, fontSize: 13 }}>Note: {b.notes}</Text> : null}
      <Text style={{ fontWeight: '800', color: colors.maroon, marginTop: 4 }}>₹{b.total.toLocaleString('en-IN')}</Text>
      {actor === 'customer' && b.status === 'requested' && (
        <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>Waiting for the specialist to respond.</Text>
      )}
      {actor === 'customer' && b.status === 'accepted' && (
        <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>The specialist accepted. Confirm to lock it in.</Text>
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {allowedNext(actor, b.status).map((to) => (
          <Button
            key={to} title={ACTION[to]} loading={busy === to}
            variant={to === 'rejected' || to === 'cancelled' ? 'outline' : 'primary'}
            onPress={() => act(to)} style={{ paddingVertical: 9, paddingHorizontal: 14 }}
          />
        ))}
      </View>
      {actor === 'customer' && b.status === 'completed' && (
        review ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
            <Stars value={review.rating} />
            <Text style={{ color: colors.muted, fontSize: 12 }}>{review.hidden ? 'Your review was hidden by an admin' : 'You reviewed this'}</Text>
          </View>
        ) : (
          <Button title="Rate this service" variant="gold" icon="star" onPress={() => router.push({ pathname: '/review/[bookingId]', params: { bookingId: b.id } })}
            style={{ paddingVertical: 9, paddingHorizontal: 14, alignSelf: 'flex-start', marginTop: 8 }} />
        )
      )}
      {REPORTABLE.includes(b.status) && (
        <Text accessibilityRole="link" style={{ color: colors.muted, fontSize: 12, marginTop: 10, textDecorationLine: 'underline' }}
          onPress={() => router.push({ pathname: '/complaint/[bookingId]', params: { bookingId: b.id } })}>
          Report a problem
        </Text>
      )}
      {error ? <Text style={{ color: colors.danger, marginTop: 6 }}>{error}</Text> : null}
    </View>
  );
}
