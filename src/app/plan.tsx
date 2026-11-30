import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, EmptyState, s } from '../components/ui';
import { useApp } from '../context/AppContext';
import { createBookings, getPlan, listBookings, savePlan } from '../services/api';
import { byTime, endTimeOf, findOverlaps, LIVE } from '../lib/schedule';
import type { BookingDraft } from '../services/types';
import { colors, radius, spacing } from '../theme';

export default function Plan() {
  const router = useRouter();
  const { user } = useApp();
  const [items, setItems] = useState<BookingDraft[]>([]);
  const [existing, setExisting] = useState<BookingDraft[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useFocusEffect(useCallback(() => {
    if (!user) return;
    getPlan(user.id).then((p) => setItems([...p].sort(byTime)));
    listBookings({ customerId: user.id }).then((b) => setExisting(b.filter((x) => LIVE.includes(x.status))));
  }, [user]));

  const remove = async (id: string) => {
    if (!user) return;
    const next = items.filter((i) => i.id !== id);
    setItems(next);
    await savePlan(user.id, next);
  };

  const send = async () => {
    if (!user) return;
    setBusy(true);
    setError('');
    try {
      await createBookings(items, user);
      await savePlan(user.id, []);
      router.replace('/bookings');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send your requests.');
    } finally {
      setBusy(false);
    }
  };

  const overlapsInPlan = findOverlaps(items);
  const clashesWithExisting = items.flatMap((i) => existing.filter((b) => findOverlaps([i, b]).length > 0).map((b) => [i, b] as const));
  const total = items.reduce((t, i) => t + i.price + i.travelCharge, 0);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 60 }}>
        <Pressable onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <MaterialCommunityIcons name="chevron-left" size={24} color={colors.maroon} />
          <Text style={{ color: colors.maroon, fontWeight: '600' }}>Back</Text>
        </Pressable>
        <Text style={s.h1}>Your wedding plan</Text>
        <Text style={[s.muted, { marginBottom: spacing.lg }]}>Each specialist receives their own request and answers it independently.</Text>

        {items.length === 0 ? (
          <EmptyState icon="calendar-blank" title="Nothing in your plan yet" body="Open a specialist and choose Book Now to add a service." />
        ) : (
          <>
            {items.map((i) => (
              <View key={i.id} style={{ backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, marginBottom: 8 }}>
                <Text style={s.h3}>{i.startTime} – {endTimeOf(i.startTime, i.durationMins)} · {i.date}</Text>
                <Text style={{ color: colors.charcoal, marginTop: 2 }}>{i.serviceTitle}</Text>
                <Text style={s.muted}>{i.providerName} · {i.mode === 'home' ? 'At your address' : 'Studio'}</Text>
                <Text style={{ fontWeight: '800', color: colors.maroon, marginTop: 4 }}>₹{(i.price + i.travelCharge).toLocaleString('en-IN')}</Text>
                <Text style={{ color: colors.danger, fontWeight: '600', marginTop: 4 }} onPress={() => remove(i.id)}>Remove</Text>
              </View>
            ))}

            {overlapsInPlan.length > 0 && (
              <View style={{ backgroundColor: colors.goldSoft, borderRadius: radius.md, padding: spacing.md, marginTop: 4 }}>
                <Text style={[s.h3, { marginBottom: 4 }]}>Overlapping appointments</Text>
                {overlapsInPlan.map(([a, b]) => (
                  <Text key={a.id + b.id} style={s.muted}>• {a.serviceTitle} ({a.startTime}–{endTimeOf(a.startTime, a.durationMins)}) overlaps {b.serviceTitle} ({b.startTime}–{endTimeOf(b.startTime, b.durationMins)})</Text>
                ))}
                <Text style={[s.muted, { marginTop: 4 }]}>That can be fine for services done together, such as hair while makeup is finishing. Check it is what you intend.</Text>
              </View>
            )}
            {clashesWithExisting.length > 0 && (
              <View style={{ backgroundColor: colors.goldSoft, borderRadius: radius.md, padding: spacing.md, marginTop: 8 }}>
                <Text style={[s.h3, { marginBottom: 4 }]}>Clashes with your existing bookings</Text>
                {clashesWithExisting.map(([a, b]) => (
                  <Text key={a.id + b.id} style={s.muted}>• {a.serviceTitle} overlaps your booking with {b.providerName} ({b.startTime})</Text>
                ))}
              </View>
            )}

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.lg }}>
              <Text style={s.h3}>Combined estimate</Text>
              <Text style={{ fontWeight: '800', color: colors.maroon, fontSize: 18 }}>₹{total.toLocaleString('en-IN')}</Text>
            </View>
            <Text style={[s.muted, { marginTop: 4 }]}>No payment is taken now. Nothing is confirmed until each specialist accepts and you confirm.</Text>
            {error ? <Text style={{ color: colors.danger, marginTop: spacing.md }}>{error}</Text> : null}
            <Button title={`Send ${items.length} request${items.length > 1 ? 's' : ''}`} onPress={send} loading={busy} style={{ marginTop: spacing.lg }} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
