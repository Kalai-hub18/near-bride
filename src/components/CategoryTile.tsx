import React from 'react';
import { DimensionValue, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, radius, spacing } from '../theme';
import type { ServiceCategory } from '../services/types';

export function CategoryTile({ category, date, width }: { category: ServiceCategory; date?: string; width?: DimensionValue }) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/category/[id]', params: { id: category.id, date: date ?? '' } })}
      style={[st.tile, width ? { width } : null]}
    >
      <View style={st.iconWrap}>
        <MaterialCommunityIcons name={category.icon as React.ComponentProps<typeof MaterialCommunityIcons>['name']} size={26} color={colors.maroon} />
      </View>
      <Text style={st.name} numberOfLines={2}>{category.name}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  tile: { alignItems: 'center', padding: spacing.sm },
  iconWrap: {
    width: 60, height: 60, borderRadius: radius.lg, backgroundColor: colors.roseSoft,
    alignItems: 'center', justifyContent: 'center', marginBottom: 6,
  },
  name: { fontSize: 11.5, fontWeight: '600', color: colors.charcoal, textAlign: 'center' },
});
