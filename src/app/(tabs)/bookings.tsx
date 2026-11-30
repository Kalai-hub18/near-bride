import React, { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BookingCard } from '../../components/BookingCard';
import { Button, EmptyState, s } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { listBookings } from '../../services/api';
import { byTime } from '../../lib/schedule';
import type { Booking } from '../../services/types';
import { spacing } from '../../theme';

export default function Bookings() {
  const router = useRouter();
  const { user } = useApp();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    if (!user) return;
    listBookings({ customerId: user.id })
      .then((b) => setBookings([...b].sort(byTime)))
      .catch(() => setError('Could not load your bookings.'));
  }, [user]);
  useFocusEffect(load);

  // Group by wedding event so each event reads as one schedule; every booking keeps its own status.
  const events = new Map<string, Booking[]>();
  (bookings ?? []).forEach((b) => events.set(b.eventId, [...(events.get(b.eventId) ?? []), b]));

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
          <Text style={s.h1}>Bookings</Text>
          <Button title="Wedding plan" variant="outline" icon="calendar-edit" onPress={() => router.push('/plan')} style={{ paddingVertical: 8 }} />
        </View>
        {error ? <EmptyState icon="alert-circle-outline" title={error} /> : null}
        {bookings && bookings.length === 0 && !error && (
          <EmptyState icon="calendar-heart" title="No bookings yet" body="Find a specialist, add services to your wedding plan, then send your requests." />
        )}
        {[...events.values()].map((group, idx) => (
          <View key={group[0].eventId} style={{ marginBottom: spacing.lg }}>
            <Text style={[s.h2, { marginBottom: 4 }]}>Event {idx + 1}</Text>
            <Text style={[s.muted, { marginBottom: spacing.sm }]}>
              {group.length} appointment{group.length > 1 ? 's' : ''} · ₹{group.filter((b) => !['cancelled', 'rejected'].includes(b.status)).reduce((t, b) => t + b.total, 0).toLocaleString('en-IN')} active total
            </Text>
            {group.map((b) => <BookingCard key={b.id} booking={b} actor="customer" onChanged={load} />)}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
