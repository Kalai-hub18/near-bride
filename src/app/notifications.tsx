import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter, type Href } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, DevBanner, EmptyState, s } from '../components/ui';
import { useApp } from '../context/AppContext';
import { listNotifications, markAllRead, markRead } from '../services/notifications';
import type { AppNotification } from '../services/types';
import { colors, radius, spacing } from '../theme';

const ago = (iso: string) => {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  if (mins < 1440) return `${Math.round(mins / 60)} h ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

export default function Notifications() {
  const router = useRouter();
  const { user } = useApp();
  const [items, setItems] = useState<AppNotification[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    if (user) listNotifications(user).then(setItems).catch(() => setError('Could not load notifications.'));
  }, [user]);
  useFocusEffect(load);

  const open = async (n: AppNotification) => {
    if (!user) return;
    if (!n.read) await markRead(user, n.id);
    if (n.link) router.push(n.link as Href);
    else load();
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }}>
        <Pressable onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <MaterialCommunityIcons name="chevron-left" size={24} color={colors.maroon} />
          <Text style={{ color: colors.maroon, fontWeight: '600' }}>Back</Text>
        </Pressable>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
          <Text style={s.h1}>Notifications</Text>
          {items?.some((n) => !n.read) && user && (
            <Button title="Mark all read" variant="outline" style={{ paddingVertical: 8 }}
              onPress={async () => { await markAllRead(user); load(); }} />
          )}
        </View>
        <View style={{ marginBottom: spacing.md }}>
          <DevBanner text="These are in-app messages. Alerts that reach your phone when the app is closed need the backend." />
        </View>
        {error ? <EmptyState icon="alert-circle-outline" title={error} /> : null}
        {items && items.length === 0 && !error && (
          <EmptyState icon="bell-outline" title="Nothing yet" body="Booking updates, reviews and decisions from the NearBride team will show up here." />
        )}
        {items?.map((n) => (
          <Pressable
            key={n.id} onPress={() => open(n)} accessibilityRole="button"
            style={{ backgroundColor: n.read ? colors.white : colors.roseSoft, borderRadius: radius.md, padding: spacing.md, marginBottom: 8, flexDirection: 'row', gap: 10 }}
          >
            <View style={{ width: 8, height: 8, borderRadius: 4, marginTop: 6, backgroundColor: n.read ? 'transparent' : colors.maroon }} />
            <View style={{ flex: 1 }}>
              <Text style={[s.h3, { fontSize: 15 }]}>{n.title}</Text>
              <Text style={{ color: colors.charcoal, marginTop: 2 }}>{n.body}</Text>
              <Text style={[s.muted, { marginTop: 4, fontSize: 12 }]}>{ago(n.createdAt)}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
