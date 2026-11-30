import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, DevBanner, EmptyState, Field, SectionTitle, s } from '../../components/ui';
import { DateStrip } from '../../components/DateStrip';
import { useApp } from '../../context/AppContext';
import { getPlan, getProvider, listBookings, PLATFORM_FEE, savePlan } from '../../services/api';
import { distanceKm } from '../../lib/geo';
import { endTimeOf, openSlots } from '../../lib/schedule';
import type { Booking, Provider } from '../../services/types';
import { colors, radius, spacing } from '../../theme';

export default function BookProvider() {
  const { id, date: dateParam } = useLocalSearchParams<{ id: string; date?: string }>();
  const router = useRouter();
  const { user, locality, localities, addresses } = useApp();
  const [provider, setProvider] = useState<Provider | null | undefined>(undefined);
  const [held, setHeld] = useState<Booking[]>([]);
  const [svcIdx, setSvcIdx] = useState(0);
  const [date, setDate] = useState<string | undefined>(dateParam || undefined);
  const [time, setTime] = useState<string | undefined>();
  const [mode, setMode] = useState<'home' | 'studio'>('home');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getProvider(id).then((p) => {
      setProvider(p ?? null);
      if (p && !p.homeService) setMode('studio');
    });
    listBookings({ providerId: id }).then(setHeld);
  }, [id]);

  const service = provider?.services[svcIdx];
  const slots = useMemo(
    () => (provider && service && date ? openSlots(provider, date, service.durationMins, held) : []),
    [provider, service, date, held],
  );
  useEffect(() => { if (time && !slots.includes(time)) setTime(undefined); }, [slots, time]);

  if (provider === undefined) return <SafeAreaView style={{ flex: 1, padding: spacing.xl }}><Text style={s.muted}>Loading…</Text></SafeAreaView>;
  if (provider === null || !service) return <SafeAreaView style={{ flex: 1 }}><EmptyState icon="alert-circle-outline" title="Specialist not found" /></SafeAreaView>;
  if (user?.id === provider.ownerId) {
    return <SafeAreaView style={{ flex: 1 }}><EmptyState icon="account-cancel" title="You can't book your own services" /></SafeAreaView>;
  }

  const base = localities.find((l) => l.id === provider.baseLocalityId);
  const km = locality && base && Number.isFinite(locality.coords.lat) && Number.isFinite(base.coords.lat)
    ? distanceKm(locality.coords, base.coords) : null;
  const travel = mode === 'home' && km !== null ? Math.round(km * provider.travelChargePerKm) : 0;
  const total = service.price + travel + PLATFORM_FEE;

  const addToPlan = async () => {
    if (!user) return;
    if (!date || !time) { setError('Choose a date and an available time.'); return; }
    if (mode === 'home' && address.trim().length < 5) { setError('Enter the service address.'); return; }
    const plan = await getPlan(user.id);
    await savePlan(user.id, [...plan, {
      id: `d-${Date.now()}`, providerId: provider.id, providerName: provider.name, categoryId: service.categoryId,
      serviceTitle: service.title, price: service.price, travelCharge: travel, mode,
      address: mode === 'home' ? address.trim() : `${provider.name} (studio, ${base?.name ?? ''})`,
      notes: notes.trim(), date, startTime: time, durationMins: service.durationMins,
    }]);
    router.replace('/plan');
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <MaterialCommunityIcons name="chevron-left" size={24} color={colors.maroon} />
          <Text style={{ color: colors.maroon, fontWeight: '600' }}>Back</Text>
        </Pressable>
        <Text style={s.h1}>Book {provider.name}</Text>
        {provider.isSeedData && (
          <View style={{ marginVertical: spacing.md }}>
            <DevBanner text="Demo provider: this is a fictional business and cannot respond, so a request to it will stay 'requested'. Register a specialist account on this device to test the full flow." />
          </View>
        )}

        <SectionTitle title="1. Service" />
        {provider.services.map((sv, i) => (
          <Pressable key={`${sv.title}-${i}`} onPress={() => setSvcIdx(i)}
            style={{ backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, marginBottom: 8, borderWidth: 1.5, borderColor: i === svcIdx ? colors.maroon : colors.border }}>
            <Text style={s.h3}>{sv.title}  ·  ₹{sv.price.toLocaleString('en-IN')}</Text>
            <Text style={s.muted}>{sv.durationMins} min</Text>
          </Pressable>
        ))}

        <SectionTitle title="2. Date" />
        <DateStrip value={date} onChange={setDate} />

        <SectionTitle title="3. Time" />
        {!date ? <Text style={s.muted}>Pick a date to see available times.</Text>
          : slots.length === 0 ? <Text style={s.muted}>No free times on this date. Try another day.</Text>
          : <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{slots.map((t) => <View key={t} style={{ marginBottom: 8 }}><Chip label={t} active={time === t} onPress={() => setTime(t)} /></View>)}</View>}

        <SectionTitle title="4. Where" />
        <View style={{ flexDirection: 'row' }}>
          {provider.homeService && <Chip label="At my address" active={mode === 'home'} onPress={() => setMode('home')} />}
          {provider.studioService && <Chip label="At the studio" active={mode === 'studio'} onPress={() => setMode('studio')} />}
        </View>
        {mode === 'home' && (
          <View style={{ marginTop: spacing.md }}>
            {addresses.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.sm }}>
                {addresses.map((a) => <Chip key={a.id} label={a.label} active={address === a.line} onPress={() => setAddress(a.line)} />)}
              </ScrollView>
            )}
            <Field label="Service address" value={address} onChangeText={setAddress} multiline />
          </View>
        )}

        <Field label="Additional requirements (optional)" value={notes} onChangeText={setNotes} multiline />

        <SectionTitle title="Summary" />
        <View style={{ backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md }}>
          <Row k="Specialist" v={provider.name} />
          <Row k="Service" v={service.title} />
          <Row k="When" v={date && time ? `${date}, ${time} – ${endTimeOf(time, service.durationMins)}` : 'Not chosen yet'} />
          <Row k="Service price" v={`₹${service.price.toLocaleString('en-IN')}`} />
          <Row k="Travel" v={mode === 'studio' ? '₹0' : km === null ? 'To be confirmed' : `₹${travel.toLocaleString('en-IN')}`} />
          <Row k="Platform fee" v={`₹${PLATFORM_FEE}`} />
          <Row k="Total" v={`₹${total.toLocaleString('en-IN')}${mode === 'home' && km === null ? '+' : ''}`} bold />
        </View>
        <Text style={[s.muted, { marginTop: 6 }]}>No payment is taken. The specialist must accept your request first.</Text>

        {error ? <Text style={{ color: colors.danger, marginTop: spacing.md }}>{error}</Text> : null}
        <Button title="Add to wedding plan" icon="calendar-plus" onPress={addToPlan} style={{ marginTop: spacing.lg }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
      <Text style={s.muted}>{k}</Text>
      <Text style={[{ color: colors.charcoal, flexShrink: 1, textAlign: 'right' }, bold && { fontWeight: '800', color: colors.maroon }]}>{v}</Text>
    </View>
  );
}
