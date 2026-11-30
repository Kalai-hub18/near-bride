import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CategoryTile } from '../../components/CategoryTile';
import { s } from '../../components/ui';
import { categories } from '../../data/categories';
import { spacing } from '../../theme';

export default function Explore() {
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
        <Text style={s.h1}>All services</Text>
        <Text style={[s.muted, { marginBottom: spacing.lg }]}>Pick a service to see specialists near you.</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {categories.map((c) => <CategoryTile key={c.id} category={c} width="33.33%" />)}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
