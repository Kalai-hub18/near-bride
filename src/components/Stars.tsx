import React from 'react';
import { Pressable, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme';

/** Read-only when `onChange` is omitted. */
export function Stars({ value, onChange, size = 16 }: { value: number; onChange?: (n: number) => void; size?: number }) {
  return (
    <View style={{ flexDirection: 'row' }} accessibilityLabel={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const icon = <MaterialCommunityIcons name={i <= value ? 'star' : 'star-outline'} size={size} color={colors.gold} />;
        return onChange ? (
          <Pressable key={i} onPress={() => onChange(i)} hitSlop={4} accessibilityRole="button" accessibilityLabel={`${i} star${i > 1 ? 's' : ''}`} style={{ padding: 3 }}>
            {icon}
          </Pressable>
        ) : <View key={i}>{icon}</View>;
      })}
    </View>
  );
}
