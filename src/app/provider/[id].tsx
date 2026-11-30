import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Button, Chip, DemoBadge, EmptyState, SectionTitle, s } from '../../components/ui';
import { getCategory } from '../../data/categories';
import { useApp } from '../../context/AppContext';
import { getProvider } from '../../services/api';
import { listReviewsFor } from '../../services/admin';
import { Stars } from '../../components/Stars';
import type { Provider, Review } from '../../services/types';
import { colors, radius, spacing } from '../../theme';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function ProviderProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { markViewed, localities } = useApp();
  const [provider, setProvider] = useState<Provider | null | undefined>(undefined);
  const [filter, setFilter] = useState<string | undefined>();
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    listReviewsFor(id).then(setReviews).catch(() => setReviews([]));
    getProvider(id).then((p) => {
      setProvider(p ?? null);
      if (p) markViewed(p.id);
    }).catch(() => setProvider(null));
  }, [id, markViewed]);

  if (provider === undefined) return <SafeAreaView style={{ flex: 1, padding: spacing.xl }}><Text style={s.muted}>Loading…</Text></SafeAreaView>;
  if (provider === null) return <SafeAreaView style={{ flex: 1 }}><EmptyState icon="alert-circle-outline" title="Specialist not found" /></SafeAreaView>;

  const areaNames = provider.coverageLocalityIds.map((l) => localities.find((x) => x.id === l)?.name).filter(Boolean).join(', ');
  const base = localities.find((l) => l.id === provider.baseLocalityId);
  const portfolio = provider.portfolio.filter((p) => !filter || p.categoryId === filter);
  const portfolioCats = [...new Set(provider.portfolio.map((p) => p.categoryId))];

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }}>
        <Pressable onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <MaterialCommunityIcons name="chevron-left" size={24} color={colors.maroon} />
          <Text style={{ color: colors.maroon, fontWeight: '600' }}>Back</Text>
        </Pressable>

        <View style={{ alignItems: 'center', marginBottom: spacing.lg }}>
          {provider.photoUri
            ? <Image source={{ uri: provider.photoUri }} style={{ width: 88, height: 88, borderRadius: 44 }} />
            : <Avatar name={provider.name} size={88} />}
          <Text style={[s.h1, { fontSize: 22, marginTop: spacing.md, textAlign: 'center' }]}>{provider.name}</Text>
          <Text style={s.muted}>{provider.specialization}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
            <MaterialCommunityIcons name="star" size={16} color={colors.gold} />
            <Text style={s.h3}>{provider.rating.toFixed(1)}</Text>
            <Text style={s.muted}>({provider.reviewCount} reviews)</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            {provider.verified
              ? <Text style={{ color: colors.success, fontWeight: '700' }}>✓ Verified</Text>
              : <Text style={s.muted}>Verification pending</Text>}
            {provider.isSeedData && <DemoBadge />}
          </View>
        </View>

        <Text style={[s.muted, { marginBottom: spacing.lg }]}>{provider.bio}</Text>

        <SectionTitle title="Services & prices" />
        {provider.services.map((sv) => (
          <View key={sv.title} style={{ backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, marginBottom: 8 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={[s.h3, { flex: 1 }]}>{sv.title}</Text>
              <Text style={{ fontWeight: '800', color: colors.maroon }}>₹{sv.price.toLocaleString('en-IN')}</Text>
            </View>
            <Text style={s.muted}>{getCategory(sv.categoryId)?.name} · {sv.durationMins} min</Text>
            <Text style={[s.muted, { marginTop: 2 }]}>{sv.description}</Text>
          </View>
        ))}

        <SectionTitle title="Portfolio" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.sm }}>
          <Chip label="All" active={!filter} onPress={() => setFilter(undefined)} />
          {portfolioCats.map((c) => <Chip key={c} label={getCategory(c)?.name ?? c} active={filter === c} onPress={() => setFilter(c)} />)}
        </ScrollView>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.sm }}>
          {portfolio.map((p) => (
            p.uri ? (
              <Image key={p.id} source={{ uri: p.uri }} style={{ width: '31%', aspectRatio: 1, borderRadius: radius.md }} />
            ) : (
              <View key={p.id} style={{ width: '31%', aspectRatio: 1, backgroundColor: colors.roseSoft, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', padding: 6 }}>
                <MaterialCommunityIcons name="image-outline" size={26} color={colors.rose} />
                <Text style={{ fontSize: 10, color: colors.muted, textAlign: 'center' }}>{p.label}</Text>
              </View>
            )
          ))}
        </View>
        <Text style={[s.muted, { marginBottom: spacing.lg }]}>{provider.isSeedData ? 'Demo providers show placeholder tiles instead of photos.' : provider.portfolio.length === 0 ? 'This specialist has not added photos yet.' : ''}</Text>

        <SectionTitle title="Reviews" />
        {reviews.length === 0 ? (
          <Text style={[s.muted, { marginBottom: spacing.lg }]}>{provider.reviewCount > 0 ? 'Rating shown is from before reviews were collected in the app.' : 'No reviews yet.'}</Text>
        ) : (
          <View style={{ marginBottom: spacing.lg }}>
            {reviews.slice(0, 10).map((r) => (
              <View key={r.id} style={{ backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, marginBottom: 8 }}>
                <Stars value={r.rating} />
                <Text style={[s.muted, { marginTop: 2 }]}>{r.customerName.split(' ')[0]} · {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
                {r.comment ? <Text style={{ color: colors.charcoal, marginTop: 4 }}>{r.comment}</Text> : null}
              </View>
            ))}
          </View>
        )}

        <SectionTitle title="Where they work" />
        <Text style={s.muted}>Based in {base?.name}, {base?.city} (general area only).</Text>
        <Text style={s.muted}>Serves: {areaNames}</Text>
        <Text style={s.muted}>Travel radius {provider.travelRadiusKm} km · ₹{provider.travelChargePerKm}/km travel charge</Text>
        <Text style={s.muted}>{[provider.homeService && 'At-home service', provider.studioService && 'Studio appointments'].filter(Boolean).join(' · ')}</Text>

        <SectionTitle title="Typical working days" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {DAYS.map((d, i) => <Chip key={d} label={d} active={provider.workingDays.includes(i)} />)}
        </View>
        <Text style={[s.muted, { marginTop: 4 }]}>{provider.workingHours.start} – {provider.workingHours.end}. Free times are shown when you book.</Text>

        <View style={{ marginTop: spacing.xl }}>
          <Button title="Book Now" onPress={() => router.push({ pathname: '/book/[id]', params: { id: provider.id } })} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
