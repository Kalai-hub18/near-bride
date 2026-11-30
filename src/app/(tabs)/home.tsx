import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, DevBanner, EmptyState, SectionTitle, s } from '../../components/ui';
import { CategoryTile } from '../../components/CategoryTile';
import { DateStrip } from '../../components/DateStrip';
import { ProviderCard } from '../../components/ProviderCard';
import { NotificationBell } from '../../components/NotificationBell';
import { categories } from '../../data/categories';
import { useApp } from '../../context/AppContext';
import { DEV_MODE, listProviders } from '../../services/api';
import { matchProviders } from '../../lib/matching';
import type { Provider } from '../../services/types';
import { colors, radius, spacing } from '../../theme';

export default function Home() {
  const router = useRouter();
  const { user, locality, localities, recentIds } = useApp();
  const [providers, setProviders] = useState<Provider[] | null>(null);
  const [error, setError] = useState('');
  const [serviceId, setServiceId] = useState<string | undefined>();
  const [date, setDate] = useState<string | undefined>();

  useEffect(() => {
    listProviders().then(setProviders).catch(() => setError('Could not load specialists.'));
  }, []);

  const nearby = useMemo(
    () => (providers && locality ? matchProviders(providers, localities, { localityId: locality.id }, 'recommended') : []),
    [providers, localities, locality],
  );
  const topRated = useMemo(() => [...nearby].sort((a, b) => b.provider.rating - a.provider.rating).slice(0, 3), [nearby]);
  const recent = useMemo(
    () => recentIds.map((id) => nearby.find((m) => m.provider.id === id)).filter((m): m is NonNullable<typeof m> => !!m),
    [recentIds, nearby],
  );

  const find = () =>
    router.push({ pathname: '/category/[id]', params: { id: serviceId ?? 'all', date: date ?? '' } });

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={s.muted}>Hello, {user?.name.split(' ')[0] ?? 'there'}</Text>
            <Pressable onPress={() => router.push('/location')} style={{ flexDirection: 'row', alignItems: 'center' }}>
              <MaterialCommunityIcons name="map-marker" size={18} color={colors.maroon} />
              <Text style={[s.h3, { marginHorizontal: 4 }]}>{locality ? `${locality.name}, ${locality.city}` : 'Select location'}</Text>
              <MaterialCommunityIcons name="chevron-down" size={18} color={colors.muted} />
            </Pressable>
          </View>
          <NotificationBell />
        </View>

        <Text style={[s.h1, { marginTop: spacing.xl, fontSize: 26 }]}>Find the Perfect Bridal Specialist Near You</Text>
        <Text style={[s.muted, { marginTop: 6, marginBottom: spacing.lg }]}>Discover trusted local professionals for every wedding moment.</Text>

        {DEV_MODE && <View style={{ marginBottom: spacing.lg }}><DevBanner text="Demo mode: every specialist shown is fictional sample data, and availability is a generated pattern." /></View>}

        <View style={{ backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.xl }}>
          <Text style={s.label}>1. Location</Text>
          <Pressable onPress={() => router.push('/location')} style={{ padding: 12, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, marginBottom: spacing.md }}>
            <Text style={{ color: colors.charcoal }}>{locality ? `${locality.name}, ${locality.city}` : 'Select location'}</Text>
          </Pressable>
          <Text style={s.label}>2. Service</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
            {categories.map((c) => (
              <Chip key={c.id} label={c.name} active={serviceId === c.id} onPress={() => setServiceId(serviceId === c.id ? undefined : c.id)} />
            ))}
          </ScrollView>
          <Text style={s.label}>3. Date</Text>
          <View style={{ marginBottom: spacing.lg }}><DateStrip value={date} onChange={setDate} /></View>
          <Button title="Find Specialists" icon="magnify" onPress={find} />
        </View>

        <SectionTitle title="Service categories" action="See all" onAction={() => router.push('/explore')} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.xl }}>
          {categories.slice(0, 8).map((c) => <CategoryTile key={c.id} category={c} width="25%" date={date} />)}
        </View>

        {error ? <EmptyState icon="alert-circle-outline" title={error} /> : null}
        {!providers && !error ? <Text style={s.muted}>Loading specialists…</Text> : null}

        {providers && (
          <>
            <SectionTitle title="Nearby specialists" />
            {nearby.length === 0
              ? <EmptyState title="No specialists serve this area yet" body="Try another location, or check back as more providers join." />
              : nearby.slice(0, 4).map((m) => <ProviderCard key={m.provider.id} match={m} />)}

            {topRated.length > 0 && (
              <>
                <SectionTitle title="Top rated near you" />
                {topRated.map((m) => <ProviderCard key={`t-${m.provider.id}`} match={m} />)}
              </>
            )}

            {recent.length > 0 && (
              <>
                <SectionTitle title="Recently viewed" />
                {recent.map((m) => <ProviderCard key={`r-${m.provider.id}`} match={m} />)}
              </>
            )}
          </>
        )}

        <View style={{ backgroundColor: colors.goldSoft, borderRadius: radius.lg, padding: spacing.lg, marginTop: spacing.md }}>
          <Text style={s.h3}>Bridal packages & offers</Text>
          <Text style={[s.muted, { marginTop: 4 }]}>Packages and promotions will appear here once providers and admins publish real ones.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
