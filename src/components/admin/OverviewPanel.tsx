import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { EmptyState, s } from '../ui';
import { StatCard, inr } from './shared';
import { getAdminStats, type AdminStats } from '../../services/admin';
import { getSettings } from '../../services/settings';
import { spacing } from '../../theme';

export function OverviewPanel({ goTo }: { goTo: (tab: 'providers' | 'complaints') => void }) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [commission, setCommission] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    getAdminStats().then(setStats).catch(() => setError('Could not load the overview.'));
    getSettings().then((x) => setCommission(x.commissionPercent));
  }, []);

  if (error) return <EmptyState icon="alert-circle-outline" title={error} />;
  if (!stats) return <Text style={s.muted}>Loading…</Text>;

  const waiting = stats.providers.pending + stats.openComplaints;
  return (
    <View style={{ gap: 10 }}>
      {waiting > 0 && (
        <View style={{ marginBottom: spacing.sm }}>
          <Text style={s.h2}>Needs attention</Text>
          {stats.providers.pending > 0 && (
            <Text style={{ color: '#8A6A25', fontWeight: '700', marginTop: 4 }} onPress={() => goTo('providers')}>
              {stats.providers.pending} specialist{stats.providers.pending > 1 ? 's' : ''} waiting for verification ›
            </Text>
          )}
          {stats.openComplaints > 0 && (
            <Text style={{ color: '#8A6A25', fontWeight: '700', marginTop: 4 }} onPress={() => goTo('complaints')}>
              {stats.openComplaints} open complaint{stats.openComplaints > 1 ? 's' : ''} ›
            </Text>
          )}
        </View>
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <StatCard label="Bookings" value={String(stats.bookings.total)} hint={`${stats.bookings.active} active · ${stats.bookings.completed} completed`} />
        <StatCard label="Completed value" value={inr(stats.completedValue)} hint="Service plus travel" />
        <StatCard label="Commission earned" value={inr(stats.commissionEarned)} hint={`${commission}% on new bookings`} />
        <StatCard label="Open complaints" value={String(stats.openComplaints)} />
        <StatCard label="Specialists" value={String(stats.providers.total - stats.providers.demo)}
          hint={`${stats.providers.approved} verified · ${stats.providers.pending} pending · ${stats.providers.suspended} suspended · ${stats.providers.demo} demo`} />
        <StatCard label="Reviews" value={String(stats.reviews.total)} hint={`${stats.reviews.hidden} hidden`} />
      </View>
      <Text style={[s.muted, { marginTop: spacing.sm }]}>
        Figures cover bookings made on this device only. Platform-wide numbers need the backend.
      </Text>
    </View>
  );
}
