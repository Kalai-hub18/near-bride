import React from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { colors, radius } from '../theme';

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function nextDays(n = 21): { iso: string; day: string; num: number; mon: string }[] {
  const out = [];
  const now = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    out.push({
      iso: iso(d),
      day: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      num: d.getDate(),
      mon: d.toLocaleDateString('en-IN', { month: 'short' }),
    });
  }
  return out;
}

export function DateStrip({ value, onChange }: { value?: string; onChange: (iso: string | undefined) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {nextDays().map((d) => {
        const active = d.iso === value;
        return (
          <Pressable
            key={d.iso}
            onPress={() => onChange(active ? undefined : d.iso)}
            style={{
              width: 58, paddingVertical: 10, marginRight: 8, alignItems: 'center', borderRadius: radius.md,
              backgroundColor: active ? colors.maroon : colors.white, borderWidth: 1,
              borderColor: active ? colors.maroon : colors.border,
            }}
          >
            <Text style={{ fontSize: 11, color: active ? colors.rose : colors.muted }}>{d.day}</Text>
            <Text style={{ fontSize: 18, fontWeight: '800', color: active ? colors.white : colors.charcoal }}>{d.num}</Text>
            <Text style={{ fontSize: 11, color: active ? colors.rose : colors.muted }}>{d.mon}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
