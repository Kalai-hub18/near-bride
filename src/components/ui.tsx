import React from 'react';
import {
  ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

export function Button({
  title, onPress, variant = 'primary', loading, disabled, icon, style,
}: {
  title: string; onPress: () => void; variant?: 'primary' | 'outline' | 'gold' | 'ghost';
  loading?: boolean; disabled?: boolean; icon?: IconName; style?: ViewStyle;
}) {
  const bg = variant === 'primary' ? colors.maroon : variant === 'gold' ? colors.gold : 'transparent';
  const fg = variant === 'outline' || variant === 'ghost' ? colors.maroon : colors.white;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        s.btn, { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        variant === 'outline' && { borderWidth: 1.5, borderColor: colors.maroon }, style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : (
        <>
          {icon && <MaterialCommunityIcons name={icon} size={18} color={fg} style={{ marginRight: 6 }} />}
          <Text style={[s.btnText, { color: fg }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        placeholderTextColor="#A99DA1"
        {...props}
        style={[s.input, error ? { borderColor: colors.danger } : null]}
      />
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && { backgroundColor: colors.maroon, borderColor: colors.maroon }]}>
      <Text style={[s.chipText, active && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

export function Avatar({ name, size = 56 }: { name: string; size?: number }) {
  const initials = name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.rose, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: colors.white, fontWeight: '700', fontSize: size / 2.8 }}>{initials}</Text>
    </View>
  );
}

export function DemoBadge() {
  return (
    <View style={s.demo}>
      <Text style={s.demoText}>DEMO DATA</Text>
    </View>
  );
}

export function DevBanner({ text }: { text: string }) {
  return (
    <View style={s.banner}>
      <MaterialCommunityIcons name="information-outline" size={16} color={colors.maroon} />
      <Text style={s.bannerText}>{text}</Text>
    </View>
  );
}

export function EmptyState({ icon = 'magnify', title, body }: { icon?: IconName; title: string; body?: string }) {
  return (
    <View style={{ alignItems: 'center', padding: spacing.xxl }}>
      <MaterialCommunityIcons name={icon} size={44} color={colors.rose} />
      <Text style={[s.h3, { marginTop: spacing.md, textAlign: 'center' }]}>{title}</Text>
      {body ? <Text style={[s.muted, { textAlign: 'center', marginTop: 4 }]}>{body}</Text> : null}
    </View>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: spacing.md }}>
      <Text style={s.h2}>{title}</Text>
      {action ? <Text onPress={onAction} style={{ color: colors.maroon, fontWeight: '600' }}>{action}</Text> : null}
    </View>
  );
}

export const s = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, paddingHorizontal: 20, borderRadius: radius.pill },
  btnText: { fontWeight: '700', fontSize: 15 },
  label: { fontSize: 13, fontWeight: '600', color: colors.charcoal, marginBottom: 6 },
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: colors.charcoal },
  error: { color: colors.danger, fontSize: 12, marginTop: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, marginRight: 8 },
  chipText: { color: colors.charcoal, fontWeight: '600', fontSize: 13 },
  demo: { backgroundColor: colors.goldSoft, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, alignSelf: 'flex-start' },
  demoText: { fontSize: 9, fontWeight: '800', color: '#8A6A25', letterSpacing: 0.6 },
  banner: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.goldSoft, padding: 10, borderRadius: radius.sm, gap: 8 },
  bannerText: { flex: 1, fontSize: 12, color: colors.charcoal },
  h1: { fontSize: 28, fontWeight: '800', color: colors.maroon },
  h2: { fontSize: 18, fontWeight: '700', color: colors.charcoal },
  h3: { fontSize: 16, fontWeight: '700', color: colors.charcoal },
  muted: { fontSize: 13, color: colors.muted },
});
