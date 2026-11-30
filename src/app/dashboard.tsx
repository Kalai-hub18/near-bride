import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useFocusEffect, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Button, Chip, DevBanner, Field, SectionTitle, s } from '../components/ui';
import { categories, getCategory } from '../data/categories';
import { useApp } from '../context/AppContext';
import { BookingCard } from '../components/BookingCard';
import { NotificationBell } from '../components/NotificationBell';
import { getMyProvider, listBookings, saveMyProvider } from '../services/api';
import type { Booking, Provider, ProviderService } from '../services/types';
import { colors, radius, spacing } from '../theme';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, alignItems: 'center' }}>
      <Text style={{ fontSize: 18, fontWeight: '800', color: colors.maroon }}>{value}</Text>
      <Text style={s.muted}>{label}</Text>
    </View>
  );
}

function VerificationNotice({ p }: { p: Provider }) {
  const st = p.verification?.status ?? 'pending';
  const copy = {
    pending: ['Waiting for verification', 'Your profile is visible to customers with a "verification pending" label until an admin approves it.', colors.gold],
    approved: ['Verified', 'Customers see a verified badge on your profile.', colors.success],
    rejected: ['Not approved', `${p.verification?.note ?? 'Please review your details.'} Fix the issue and save to resubmit. You are hidden from customers meanwhile.`, colors.danger],
    suspended: ['Suspended', `${p.verification?.note ?? ''} You are hidden from customers and cannot update bookings. Contact NearBride support.`, colors.danger],
  }[st];
  return (
    <View style={{ borderLeftWidth: 4, borderLeftColor: copy[2], backgroundColor: colors.white, borderRadius: radius.sm, padding: spacing.md, marginBottom: spacing.md }}>
      <Text style={{ fontWeight: '800', color: copy[2] }}>{copy[0]}</Text>
      <Text style={s.muted}>{copy[1]}</Text>
    </View>
  );
}

const DAYS =['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const blank = (ownerId: string, name: string): Provider => ({
  id: `mine-${ownerId}`, ownerId, name: '', specialization: '', bio: '',
  verified: false, isSeedData: false, rating: 0, reviewCount: 0,
  baseLocalityId: '', coverageLocalityIds: [], travelRadiusKm: 10, homeService: true, studioService: false,
  travelChargePerKm: 10, services: [], workingDays: [1, 2, 3, 4, 5, 6],
  workingHours: { start: '08:00', end: '18:00' }, blockedDates: [], portfolio: [],
});

export default function Dashboard() {
  const router = useRouter();
  const { user, signOut, localities, ready } = useApp();
  const [p, setP] = useState<Provider | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  // new-service draft
  const [svcCat, setSvcCat] = useState('');
  const [svcTitle, setSvcTitle] = useState('');
  const [svcPrice, setSvcPrice] = useState('');
  const [svcMins, setSvcMins] = useState('');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcErr, setSvcErr] = useState('');
  const [shotCat, setShotCat] = useState('');

  const [mine, setMine] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const loadBookings = useCallback(() => {
    if (user) listBookings({ providerId: `mine-${user.id}` }).then(setBookings).catch(() => setErrors(['Could not load bookings.']));
  }, [user]);
  useFocusEffect(loadBookings);
  // Pick up an admin decision made while this screen was in the background, without touching unsaved edits.
  useFocusEffect(useCallback(() => {
    if (!user) return;
    getMyProvider(user.id).then((fresh) => {
      if (fresh) setP((cur) => (cur ? { ...cur, verified: fresh.verified, verification: fresh.verification } : cur));
    });
  }, [user]));

  useEffect(() => {
    if (!ready) return;
    if (!user || user.role !== 'provider') { router.replace('/'); return; }
    getMyProvider(user.id).then((existing) => {
      setMine(!!existing);
      setP(existing ?? blank(user.id, user.name));
    });
  }, [ready, user, router]);

  const completed = bookings.filter((b) => b.status === 'completed');
  const earned = completed.reduce((t, b) => t + b.total - (b.commission ?? 0), 0);
  const commissionPaid = completed.reduce((t, b) => t + (b.commission ?? 0), 0);
  const pendingReq = bookings.filter((b) => b.status === 'requested');

  if (!p || !user) return <SafeAreaView style={{ flex: 1, padding: spacing.xl }}><Text style={s.muted}>Loading…</Text></SafeAreaView>;

  const set = (patch: Partial<Provider>) => { setSaved(false); setP({ ...p, ...patch }); };
  const toggleIn = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const pickPhoto = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7, allowsEditing: true, aspect: [1, 1] });
    if (!r.canceled) set({ photoUri: r.assets[0].uri });
  };

  const addPortfolio = async () => {
    if (!shotCat) { Alert.alert('Choose a category first', 'Select which service this photo shows.'); return; }
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (r.canceled) return;
    set({
      portfolio: [...p.portfolio, {
        id: `pf-${Date.now()}`, uri: r.assets[0].uri, categoryId: shotCat, label: getCategory(shotCat)?.name ?? '',
      }],
    });
  };

  const addService = () => {
    const price = Number(svcPrice);
    const mins = Number(svcMins);
    if (!svcCat || svcTitle.trim().length < 3 || !(price > 0) || !(mins > 0)) {
      setSvcErr('Choose a category and enter a title, a price above 0 and a duration in minutes.');
      return;
    }
    setSvcErr('');
    const sv: ProviderService = { categoryId: svcCat, title: svcTitle.trim(), price, durationMins: mins, description: svcDesc.trim() };
    set({ services: [...p.services, sv] });
    setSvcTitle(''); setSvcPrice(''); setSvcMins(''); setSvcDesc('');
  };

  const save = async () => {
    const e: string[] = [];
    if (p.name.trim().length < 2) e.push('Enter your business name.');
    if (!p.specialization.trim()) e.push('Enter your specialization.');
    if (!p.baseLocalityId) e.push('Choose your base area.');
    if (p.services.length === 0) e.push('Add at least one service.');
    if (!p.homeService && !p.studioService) e.push('Offer at-home service, studio appointments, or both.');
    if (!TIME.test(p.workingHours.start) || !TIME.test(p.workingHours.end)) e.push('Working hours must look like 09:00.');
    else if (p.workingHours.start >= p.workingHours.end) e.push('Closing time must be after opening time.');
    if (p.workingDays.length === 0) e.push('Pick at least one working day.');
    setErrors(e);
    if (e.length) return;
    setBusy(true);
    try {
      // A provider always serves their own base area.
      await saveMyProvider({ ...p, coverageLocalityIds: [...new Set([p.baseLocalityId, ...p.coverageLocalityIds])] });
      setSaved(true);
      setMine(true);
    } catch {
      setErrors(['Could not save. Please try again.']);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={s.h1}>Specialist dashboard</Text>
            <Text style={[s.muted, { marginBottom: spacing.md }]}>Hello, {user.name}</Text>
          </View>
          <NotificationBell />
        </View>
        {mine && <VerificationNotice p={p} />}
        <DevBanner text="Development mode: your profile is saved on this device only. Verification is pending until an admin approves it; the admin tool is not built yet, so you will stay unverified." />

        <SectionTitle title="Business" />
        <View style={{ alignItems: 'center', marginBottom: spacing.md }}>
          <Pressable onPress={pickPhoto}>
            {p.photoUri
              ? <Image source={{ uri: p.photoUri }} style={{ width: 88, height: 88, borderRadius: 44 }} />
              : <Avatar name={p.name || user.name} size={88} />}
          </Pressable>
          <Text style={[s.muted, { marginTop: 4 }]} onPress={pickPhoto}>Tap to change profile photo</Text>
        </View>
        <Field label="Business name" value={p.name} onChangeText={(v) => set({ name: v })} />
        <Field label="Specialization" value={p.specialization} onChangeText={(v) => set({ specialization: v })} placeholder="e.g. Bridal makeup and hairstyling" />
        <Field label="About your work" value={p.bio} onChangeText={(v) => set({ bio: v })} multiline style={{ minHeight: 70 }} />

        <SectionTitle title="Services & prices" />
        {p.services.map((sv, i) => (
          <View key={`${sv.title}-${i}`} style={{ backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, marginBottom: 8 }}>
            <Text style={s.h3}>{sv.title}  ·  ₹{sv.price.toLocaleString('en-IN')}</Text>
            <Text style={s.muted}>{getCategory(sv.categoryId)?.name} · {sv.durationMins} min</Text>
            <Text style={{ color: colors.danger, fontWeight: '600', marginTop: 4 }} onPress={() => set({ services: p.services.filter((_, j) => j !== i) })}>Remove</Text>
          </View>
        ))}
        <Text style={s.label}>Add a service</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
          {categories.map((c) => <Chip key={c.id} label={c.name} active={svcCat === c.id} onPress={() => setSvcCat(c.id)} />)}
        </ScrollView>
        <Field label="Service title" value={svcTitle} onChangeText={setSvcTitle} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Field label="Price (₹)" value={svcPrice} onChangeText={setSvcPrice} keyboardType="number-pad" /></View>
          <View style={{ flex: 1 }}><Field label="Duration (min)" value={svcMins} onChangeText={setSvcMins} keyboardType="number-pad" /></View>
        </View>
        <Field label="Description (optional)" value={svcDesc} onChangeText={setSvcDesc} />
        {svcErr ? <Text style={{ color: colors.danger, marginBottom: 8 }}>{svcErr}</Text> : null}
        <Button title="Add service" variant="outline" icon="plus" onPress={addService} />

        <SectionTitle title="Where you work" />
        <Text style={s.label}>Base area (shown publicly; never your home address)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
          {localities.map((l) => <Chip key={l.id} label={l.name} active={p.baseLocalityId === l.id} onPress={() => set({ baseLocalityId: l.id })} />)}
        </ScrollView>
        <Text style={s.label}>Other areas you serve</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.md }}>
          {localities.filter((l) => l.id !== p.baseLocalityId).map((l) => (
            <View key={l.id} style={{ marginBottom: 8 }}>
              <Chip label={l.name} active={p.coverageLocalityIds.includes(l.id)} onPress={() => set({ coverageLocalityIds: toggleIn(p.coverageLocalityIds, l.id) })} />
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Field label="Travel radius (km)" value={String(p.travelRadiusKm)} keyboardType="number-pad"
              onChangeText={(v) => set({ travelRadiusKm: Math.max(0, Number(v.replace(/\D/g, '')) || 0) })} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Travel charge (₹/km)" value={String(p.travelChargePerKm)} keyboardType="number-pad"
              onChangeText={(v) => set({ travelChargePerKm: Math.max(0, Number(v.replace(/\D/g, '')) || 0) })} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <Text style={s.h3}>At-home service</Text>
          <Switch value={p.homeService} onValueChange={(v) => set({ homeService: v })} trackColor={{ true: colors.maroon }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={s.h3}>Studio appointments</Text>
          <Switch value={p.studioService} onValueChange={(v) => set({ studioService: v })} trackColor={{ true: colors.maroon }} />
        </View>

        <SectionTitle title="Working days & hours" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.md }}>
          {DAYS.map((d, i) => (
            <View key={d} style={{ marginBottom: 8 }}>
              <Chip label={d} active={p.workingDays.includes(i)}
                onPress={() => set({ workingDays: p.workingDays.includes(i) ? p.workingDays.filter((x) => x !== i) : [...p.workingDays, i].sort() })} />
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Field label="Opens (HH:mm)" value={p.workingHours.start} onChangeText={(v) => set({ workingHours: { ...p.workingHours, start: v } })} /></View>
          <View style={{ flex: 1 }}><Field label="Closes (HH:mm)" value={p.workingHours.end} onChangeText={(v) => set({ workingHours: { ...p.workingHours, end: v } })} /></View>
        </View>

        <SectionTitle title="Portfolio" />
        <Text style={s.label}>Pick a category, then add a photo of your real work</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
          {categories.map((c) => <Chip key={c.id} label={c.name} active={shotCat === c.id} onPress={() => setShotCat(c.id)} />)}
        </ScrollView>
        <Button title="Add portfolio photo" variant="outline" icon="image-plus" onPress={addPortfolio} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md }}>
          {p.portfolio.map((pf) => (
            <View key={pf.id} style={{ width: '31%', aspectRatio: 1 }}>
              {pf.uri ? <Image source={{ uri: pf.uri }} style={{ flex: 1, borderRadius: radius.md }} /> : null}
              <Pressable onPress={() => set({ portfolio: p.portfolio.filter((x) => x.id !== pf.id) })}
                style={{ position: 'absolute', top: 4, right: 4, backgroundColor: colors.white, borderRadius: 12 }}>
                <MaterialCommunityIcons name="close-circle" size={22} color={colors.danger} />
              </Pressable>
            </View>
          ))}
        </View>

        <SectionTitle title="Bookings & earnings" />
        {!mine ? (
          <Text style={s.muted}>Save your profile first. Customers can only book you once it exists.</Text>
        ) : (
          <>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: spacing.md }}>
              <Stat label="Completed" value={String(completed.length)} />
              <Stat label="Earned" value={`₹${earned.toLocaleString('en-IN')}`} />
              <Stat label="Pending" value={String(pendingReq.length)} />
            </View>
            <Text style={[s.muted, { marginBottom: spacing.md }]}>Earnings are bookings you marked completed, after NearBride commission{commissionPaid > 0 ? ` (₹${commissionPaid.toLocaleString('en-IN')} so far)` : ''}. Payouts are not implemented yet.</Text>
            {bookings.length === 0 && <Text style={s.muted}>No booking requests yet.</Text>}
            {[...bookings].sort((a, b) => (a.status === 'requested' ? -1 : 0) - (b.status === 'requested' ? -1 : 0) || a.date.localeCompare(b.date))
              .map((b) => <BookingCard key={b.id} booking={b} actor="provider" onChanged={loadBookings} />)}
          </>
        )}

        {errors.length > 0 && (
          <View style={{ marginTop: spacing.lg }}>{errors.map((m) => <Text key={m} style={{ color: colors.danger }}>• {m}</Text>)}</View>
        )}
        {saved && <Text style={{ color: colors.success, marginTop: spacing.lg, fontWeight: '700' }}>Saved.</Text>}
        <View style={{ marginTop: spacing.lg, gap: 12 }}>
          <Button title="Save profile" onPress={save} loading={busy} />
          <Button title="Log out" variant="outline" onPress={async () => { await signOut(); router.replace('/login'); }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
