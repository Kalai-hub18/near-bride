import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button, Chip, DemoBadge, EmptyState, s } from '../ui';
import { Card, Pill, ReasonBox, inr } from './shared';
import { listAllProviders } from '../../services/api';
import { setVerification, statusOf } from '../../services/admin';
import { getCategory } from '../../data/categories';
import { useApp } from '../../context/AppContext';
import type { Provider } from '../../services/types';
import { colors } from '../../theme';

type Filter = 'pending' | 'approved' | 'rejected' | 'suspended' | 'demo' | 'all';
const TONE = { pending: colors.gold, approved: colors.success, rejected: colors.danger, suspended: colors.danger, demo: colors.muted } as const;

export function ProvidersPanel() {
  const { user, localities } = useApp();
  const [all, setAll] = useState<Provider[] | null>(null);
  const [filter, setFilter] = useState<Filter>('pending');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    listAllProviders().then(setAll).catch(() => setError('Could not load specialists.'));
  }, []);
  useEffect(load, [load]);

  const shown = useMemo(
    () => (all ?? []).filter((p) => filter === 'all' || statusOf(p) === filter),
    [all, filter],
  );
  if (!user) return null;
  if (error) return <EmptyState icon="alert-circle-outline" title={error} />;

  const decide = (p: Provider, status: 'approved' | 'rejected' | 'suspended') => (note: string) =>
    setVerification(user, p.id, status, note);

  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        {(['pending', 'approved', 'rejected', 'suspended', 'demo', 'all'] as Filter[]).map((f) => (
          <Chip key={f} label={f === 'demo' ? 'Demo data' : f[0].toUpperCase() + f.slice(1)} active={filter === f} onPress={() => setFilter(f)} />
        ))}
      </ScrollView>
      {all && shown.length === 0 && (
        <EmptyState icon="account-check-outline" title={filter === 'pending' ? 'Nobody is waiting' : 'Nothing here'}
          body={filter === 'pending' ? 'New specialist profiles appear here for approval.' : undefined} />
      )}
      {shown.map((p) => {
        const st = statusOf(p);
        const base = localities.find((l) => l.id === p.baseLocalityId);
        return (
          <Card key={p.id}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <Text style={[s.h3, { flex: 1 }]}>{p.name || '(No name yet)'}</Text>
              {p.isSeedData ? <DemoBadge /> : <Pill text={st} tone={TONE[st]} />}
            </View>
            <Text style={s.muted}>{p.specialization || 'No specialization'} · {base ? `${base.name}, ${base.city}` : 'No base area'}</Text>
            {!p.isSeedData && (
              <>
                <Text style={[s.muted, { marginTop: 4 }]}>
                  {p.services.length} service{p.services.length === 1 ? '' : 's'} · {p.portfolio.length} portfolio photo{p.portfolio.length === 1 ? '' : 's'} · serves {p.coverageLocalityIds.length} area{p.coverageLocalityIds.length === 1 ? '' : 's'}
                </Text>
                {p.services.map((sv) => (
                  <Text key={sv.title} style={{ color: colors.charcoal, fontSize: 13, marginTop: 2 }}>
                    • {sv.title} ({getCategory(sv.categoryId)?.name}) {inr(sv.price)} · {sv.durationMins} min
                  </Text>
                ))}
                {p.bio ? <Text style={[s.muted, { marginTop: 6 }]}>{p.bio}</Text> : null}
                {p.verification?.note ? <Text style={{ color: colors.danger, marginTop: 6, fontSize: 13 }}>Note: {p.verification.note}</Text> : null}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  {(st === 'pending' || st === 'rejected' || st === 'suspended') && (
                    <ApproveButton label={st === 'suspended' ? 'Reinstate' : 'Approve'} run={() => decide(p, 'approved')('')} onDone={load} />
                  )}
                  {st === 'pending' && (
                    <ReasonBox openLabel="Reject" placeholder="What needs fixing? The specialist sees this."
                      actions={[{ title: 'Send rejection', run: decide(p, 'rejected') }]} onDone={load} />
                  )}
                  {st === 'approved' && (
                    <ReasonBox openLabel="Suspend" placeholder="Why is this account being suspended?"
                      actions={[{ title: 'Suspend account', run: decide(p, 'suspended') }]} onDone={load} />
                  )}
                </View>
              </>
            )}
            {p.isSeedData && <Text style={[s.muted, { marginTop: 4 }]}>Sample record. It cannot be verified, rejected or suspended.</Text>}
          </Card>
        );
      })}
    </View>
  );
}

function ApproveButton({ label, run, onDone }: { label: string; run: () => Promise<void>; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return (
    <View>
      <Button title={label} loading={busy} style={{ paddingVertical: 9, paddingHorizontal: 14 }}
        onPress={async () => {
          setBusy(true);
          setError('');
          try { await run(); onDone(); } catch (e) { setError(e instanceof Error ? e.message : 'Failed.'); } finally { setBusy(false); }
        }} />
      {error ? <Text style={{ color: colors.danger, marginTop: 4 }}>{error}</Text> : null}
    </View>
  );
}
