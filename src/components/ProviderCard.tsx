import React from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Avatar, Button, DemoBadge } from './ui';
import { colors, radius, shadow, spacing } from '../theme';
import type { MatchResult } from '../services/types';

export function ProviderCard({ match, date }: { match: MatchResult; date?: string }) {
  const router = useRouter();
  const { provider: p, service, distanceKm, servesLocality, availableOnDate } = match;
  const open = () => router.push({ pathname: '/provider/[id]', params: { id: p.id, date: date ?? '' } });

  return (
    <Pressable onPress={open} style={st.card}>
      <View style={{ flexDirection: 'row' }}>
        <Avatar name={p.name} size={60} />
        <View style={{ flex: 1, marginLeft: spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
            <Text style={st.name}>{p.name}</Text>
            {p.verified && <MaterialCommunityIcons name="check-decagram" size={16} color={colors.gold} />}
          </View>
          <Text style={st.sub}>{p.specialization}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 }}>
            <MaterialCommunityIcons name="star" size={14} color={colors.gold} />
            <Text style={st.sub}>{p.rating.toFixed(1)} ({p.reviewCount})</Text>
            <Text style={st.sub}> · </Text>
            <Text style={st.sub}>
              {distanceKm !== null ? `${distanceKm.toFixed(1)} km` : 'Distance n/a'}
              {servesLocality ? ' · serves your area' : ''}
            </Text>
          </View>
        </View>
        {p.isSeedData && <DemoBadge />}
      </View>

      <View style={st.row}>
        {service && <Text style={st.price}>₹{service.price.toLocaleString('en-IN')}<Text style={st.sub}>  {service.title}</Text></Text>}
      </View>
      <Text style={st.sub}>
        {[p.homeService && 'At home', p.studioService && 'Studio'].filter(Boolean).join(' · ')}
        {availableOnDate === true ? '  ·  Works on selected date' : ''}
      </Text>
      {!p.verified && <Text style={[st.sub, { color: colors.muted, marginTop: 4 }]}>Verification pending</Text>}

      <View style={{ flexDirection: 'row', gap: 10, marginTop: spacing.md }}>
        <Button title="View Profile" variant="outline" onPress={open} style={{ flex: 1, paddingVertical: 10 }} />
        <Button title="Book Now" onPress={() => router.push({ pathname: '/book/[id]', params: { id: p.id, date: date ?? '' } })}style={{ flex: 1, paddingVertical: 10 }} />
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, ...shadow },
  name: { fontSize: 16, fontWeight: '700', color: colors.charcoal },
  sub: { fontSize: 12.5, color: colors.muted },
  row: { flexDirection: 'row', marginTop: spacing.md, marginBottom: 4 },
  price: { fontSize: 17, fontWeight: '800', color: colors.maroon },
});
