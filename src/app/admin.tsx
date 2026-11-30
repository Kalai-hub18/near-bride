import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, DevBanner, s } from '../components/ui';
import { NotificationBell } from '../components/NotificationBell';
import { OverviewPanel } from '../components/admin/OverviewPanel';
import { ProvidersPanel } from '../components/admin/ProvidersPanel';
import { ComplaintsPanel } from '../components/admin/ComplaintsPanel';
import { ReviewsPanel } from '../components/admin/ReviewsPanel';
import { SettingsPanel } from '../components/admin/SettingsPanel';
import { useApp } from '../context/AppContext';
import { spacing } from '../theme';

type Tab = 'overview' | 'providers' | 'complaints' | 'reviews' | 'settings';
const TABS: [Tab, string][] = [
  ['overview', 'Overview'], ['providers', 'Specialists'], ['complaints', 'Complaints'], ['reviews', 'Reviews'], ['settings', 'Settings'],
];

export default function Admin() {
  const router = useRouter();
  const { user, ready, signOut } = useApp();
  const [tab, setTab] = useState<Tab>('overview');

  useEffect(() => {
    if (ready && user?.role !== 'admin') router.replace('/');
  }, [ready, user, router]);

  if (!user || user.role !== 'admin') return <SafeAreaView style={{ flex: 1, padding: spacing.xl }}><Text style={s.muted}>Loading…</Text></SafeAreaView>;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={s.h1}>Admin</Text>
            <Text style={[s.muted, { marginBottom: spacing.md }]}>{user.name}</Text>
          </View>
          <NotificationBell />
        </View>
        <View style={{ marginBottom: spacing.md }}>
          <DevBanner text="Development mode: admin access is not secure on this device. Real admin permissions need the backend." />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.lg }}>
          {TABS.map(([k, label]) => <Chip key={k} label={label} active={tab === k} onPress={() => setTab(k)} />)}
        </ScrollView>

        {tab === 'overview' && <OverviewPanel goTo={setTab} />}
        {tab === 'providers' && <ProvidersPanel />}
        {tab === 'complaints' && <ComplaintsPanel />}
        {tab === 'reviews' && <ReviewsPanel />}
        {tab === 'settings' && <SettingsPanel />}

        <View style={{ marginTop: spacing.xl }}>
          <Button title="Log out" variant="outline" onPress={async () => { await signOut(); router.replace('/login'); }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
