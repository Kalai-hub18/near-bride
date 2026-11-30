import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Chip, EmptyState, s } from '../ui';
import { Card, Pill, ReasonBox, day } from './shared';
import { listComplaints, resolveComplaint } from '../../services/admin';
import { useApp } from '../../context/AppContext';
import type { Complaint } from '../../services/types';
import { colors } from '../../theme';

export function ComplaintsPanel() {
  const { user } = useApp();
  const [all, setAll] = useState<Complaint[] | null>(null);
  const [showClosed, setShowClosed] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    listComplaints().then(setAll).catch(() => setError('Could not load complaints.'));
  }, []);
  useEffect(load, [load]);

  if (!user) return null;
  if (error) return <EmptyState icon="alert-circle-outline" title={error} />;
  const shown = (all ?? []).filter((c) => (c.status === 'open') !== showClosed);

  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        <Chip label="Open" active={!showClosed} onPress={() => setShowClosed(false)} />
        <Chip label="Closed" active={showClosed} onPress={() => setShowClosed(true)} />
      </ScrollView>
      {all && shown.length === 0 && <EmptyState icon="shield-check-outline" title={showClosed ? 'No closed complaints' : 'No open complaints'} />}
      {shown.map((c) => (
        <Card key={c.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
            <Text style={[s.h3, { flex: 1 }]}>{c.reason}</Text>
            <Pill text={c.status} tone={c.status === 'open' ? colors.gold : c.status === 'resolved' ? colors.success : colors.muted} />
          </View>
          <Text style={s.muted}>
            Raised by the {c.raisedBy} · {c.customerName} with {c.providerName} · {day(c.createdAt)}
          </Text>
          <Text style={{ color: colors.charcoal, marginTop: 6 }}>{c.description}</Text>
          {c.resolution ? <Text style={{ color: colors.muted, marginTop: 6 }}>Outcome: {c.resolution}</Text> : null}
          {c.status === 'open' && (
            <View style={{ marginTop: 10 }}>
              <ReasonBox openLabel="Respond" placeholder="What was decided? The person who reported it sees this."
                actions={[
                  { title: 'Mark resolved', run: (n) => resolveComplaint(user, c.id, 'resolved', n) },
                  { title: 'Dismiss', variant: 'outline', run: (n) => resolveComplaint(user, c.id, 'dismissed', n) },
                ]}
                onDone={load} />
            </View>
          )}
        </Card>
      ))}
    </View>
  );
}
