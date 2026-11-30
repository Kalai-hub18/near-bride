import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Button, EmptyState, s } from '../ui';
import { Stars } from '../Stars';
import { Card, Pill, ReasonBox, day } from './shared';
import { listAllReviews, setReviewHidden } from '../../services/admin';
import { listAllProviders } from '../../services/api';
import { useApp } from '../../context/AppContext';
import type { Review } from '../../services/types';
import { colors } from '../../theme';

export function ReviewsPanel() {
  const { user } = useApp();
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [names, setNames] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  const load = useCallback(() => {
    listAllReviews().then(setReviews).catch(() => setError('Could not load reviews.'));
    listAllProviders().then((ps) => setNames(Object.fromEntries(ps.map((p) => [p.id, p.name]))));
  }, []);
  useEffect(load, [load]);

  if (!user) return null;
  if (error) return <EmptyState icon="alert-circle-outline" title={error} />;
  if (reviews && reviews.length === 0) {
    return <EmptyState icon="star-outline" title="No reviews yet" body="Reviews appear here after customers rate a completed booking." />;
  }

  return (
    <View>
      {reviews?.map((r) => (
        <Card key={r.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Stars value={r.rating} />
            {r.hidden && <Pill text="Hidden" tone={colors.danger} />}
          </View>
          <Text style={[s.h3, { marginTop: 4 }]}>{names[r.providerId] ?? 'Specialist'}</Text>
          <Text style={s.muted}>{r.customerName} · {day(r.createdAt)}</Text>
          {r.comment ? <Text style={{ color: colors.charcoal, marginTop: 6 }}>{r.comment}</Text> : <Text style={[s.muted, { marginTop: 6 }]}>No written comment.</Text>}
          {r.hidden && r.hiddenReason ? <Text style={{ color: colors.danger, marginTop: 6, fontSize: 13 }}>Hidden because: {r.hiddenReason}</Text> : null}
          <View style={{ marginTop: 10 }}>
            {r.hidden ? (
              <Button title="Show again" variant="outline" style={{ paddingVertical: 9, paddingHorizontal: 14, alignSelf: 'flex-start' }}
                onPress={async () => { await setReviewHidden(user, r.id, false); load(); }} />
            ) : (
              <ReasonBox openLabel="Hide review" placeholder="Why does this break the rules? (abuse, spam, not about the service…)"
                actions={[{ title: 'Hide review', run: (n) => setReviewHidden(user, r.id, true, n) }]} onDone={load} />
            )}
          </View>
        </Card>
      ))}
      <Text style={[s.muted, { marginTop: 4 }]}>Hidden reviews are removed from the specialist&apos;s profile and rating.</Text>
    </View>
  );
}
