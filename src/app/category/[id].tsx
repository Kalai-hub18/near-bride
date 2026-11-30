import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip, EmptyState, s } from '../../components/ui';
import { DateStrip } from '../../components/DateStrip';
import { ProviderCard } from '../../components/ProviderCard';
import { ProviderMap } from '../../components/ProviderMap';
import { getCategory } from '../../data/categories';
import { useApp } from '../../context/AppContext';
import { listProviders } from '../../services/api';
import { matchProviders } from '../../lib/matching';
import type { Provider, SortMode } from '../../services/types';
import { colors, spacing } from '../../theme';

const TIMES = ['05:00', '07:00', '09:00', '12:00', '15:00', '18:00'];

const SORTS: { id: SortMode; label: string }[] = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'nearest', label: 'Nearest' },
  { id: 'price', label: 'Lowest price' },
  { id: 'rating', label: 'Highest rated' },
];

export default function CategoryListing() {
  const { id, date: dateParam } = useLocalSearchParams<{ id: string; date?: string }>();
  const router = useRouter();
  const { locality, localities } = useApp();
  const category = getCategory(id);
  const [providers, setProviders] = useState<Provider[] | null>(null);
  const [error, setError] = useState('');
  const [sort, setSort] = useState<SortMode>('recommended');
  const [date, setDate] = useState<string | undefined>(dateParam || undefined);
  const [atHome, setAtHome] = useState(false);
  const [studio, setStudio] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number | undefined>();
  const [minRating, setMinRating] = useState<number | undefined>();
  const [maxDist, setMaxDist] = useState<number | undefined>();
  const [time, setTime] = useState<string | undefined>();
  const [view, setView] = useState<'list' | 'map'>('list');

  useEffect(() => {
    listProviders().then(setProviders).catch(() => setError('Could not load specialists. Please try again.'));
  }, []);

  const results = useMemo(() => {
    if (!providers || !locality) return [];
    return matchProviders(
      providers, localities,
      { localityId: locality.id, categoryId: category?.id, date, time, atHome, studio, maxPrice, minRating, maxDistanceKm: maxDist },
      sort,
    );
  }, [providers, localities, locality, category, date, time, atHome, studio, maxPrice, minRating, maxDist, sort]);

  const toggle = <T,>(cur: T | undefined, v: T, set: (x: T | undefined) => void) => set(cur === v ? undefined : v);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
        <Pressable onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <MaterialCommunityIcons name="chevron-left" size={24} color={colors.maroon} />
          <Text style={{ color: colors.maroon, fontWeight: '600' }}>Back</Text>
        </Pressable>
        <Text style={s.h1}>{category?.name ?? 'All specialists'}</Text>
        <Text style={[s.muted, { marginBottom: spacing.md }]}>
          Near {locality ? `${locality.name}, ${locality.city}` : 'you'}
        </Text>
        <View style={{ marginBottom: spacing.md }}><DateStrip value={date} onChange={setDate} /></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.sm }}>
          {TIMES.map((t) => <Chip key={t} label={t} active={time === t} onPress={() => toggle(time, t, setTime)} />)}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.sm }}>
          <Chip label="At home" active={atHome} onPress={() => setAtHome(!atHome)} />
          <Chip label="Studio" active={studio} onPress={() => setStudio(!studio)} />
          <Chip label="Under ₹5,000" active={maxPrice === 5000} onPress={() => toggle(maxPrice, 5000, setMaxPrice)} />
          <Chip label="Under ₹15,000" active={maxPrice === 15000} onPress={() => toggle(maxPrice, 15000, setMaxPrice)} />
          <Chip label="4.5★ & up" active={minRating === 4.5} onPress={() => toggle(minRating, 4.5, setMinRating)} />
          <Chip label="Within 5 km" active={maxDist === 5} onPress={() => toggle(maxDist, 5, setMaxDist)} />
          <Chip label="Within 10 km" active={maxDist === 10} onPress={() => toggle(maxDist, 10, setMaxDist)} />
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
          <Chip label="List" active={view === 'list'} onPress={() => setView('list')} />
          <Chip label="Map" active={view === 'map'} onPress={() => setView('map')} />
          {SORTS.map((o) => <Chip key={o.id} label={o.label} active={sort === o.id} onPress={() => setSort(o.id)} />)}
        </ScrollView>
      </View>

      {error ? (
        <EmptyState icon="alert-circle-outline" title={error} />
      ) : !providers ? (
        <Text style={[s.muted, { textAlign: 'center', marginTop: spacing.xl }]}>Loading specialists…</Text>
      ) : view === 'map' ? (
        <ProviderMap matches={results} localities={localities} center={locality} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(m) => m.provider.id}
          contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl }}
          ListHeaderComponent={<Text style={[s.muted, { marginBottom: 8 }]}>{results.length} specialist{results.length === 1 ? '' : 's'} found · demo data</Text>}
          ListEmptyComponent={
            <EmptyState
              title="No specialists match"
              body="Try another date, remove a filter, or choose a different location."
            />
          }
          renderItem={({ item }) => <ProviderCard match={item} date={date} />}
        />
      )}
    </SafeAreaView>
  );
}
