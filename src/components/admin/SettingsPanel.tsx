import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Field, s } from '../ui';
import { Card, inr } from './shared';
import { MAX_COMMISSION, commissionOn, getSettings, saveSettings } from '../../services/settings';
import { colors, spacing } from '../../theme';

export function SettingsPanel() {
  const [text, setText] = useState('');
  const [saved, setSaved] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getSettings().then((x) => { setText(String(x.commissionPercent)); setSaved(x.commissionPercent); });
  }, []);

  const pct = Number(text);
  const valid = text.trim() !== '' && Number.isFinite(pct) && pct >= 0 && pct <= MAX_COMMISSION;

  const save = async () => {
    setBusy(true);
    setError('');
    try {
      const next = await saveSettings({ commissionPercent: pct });
      setSaved(next.commissionPercent);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View>
      <Card>
        <Text style={s.h2}>Commission</Text>
        <Text style={[s.muted, { marginBottom: spacing.md }]}>
          The share of each service price that NearBride keeps. It is recorded on every new booking when it is made, so changing it never alters existing bookings.
        </Text>
        <Field label={`Commission percent (0 to ${MAX_COMMISSION})`} value={text} onChangeText={setText} keyboardType="decimal-pad"
          error={text !== '' && !valid ? `Enter a number from 0 to ${MAX_COMMISSION}.` : undefined} />
        {valid && <Text style={[s.muted, { marginBottom: spacing.md }]}>Example: on a {inr(10000)} service, NearBride keeps {inr(commissionOn(10000, pct))} and the specialist keeps {inr(10000 - commissionOn(10000, pct))}.</Text>}
        {error ? <Text style={{ color: colors.danger, marginBottom: 8 }}>{error}</Text> : null}
        <Button title="Save commission" onPress={save} loading={busy} disabled={!valid || pct === saved} />
        {saved !== null && pct === saved && <Text style={{ color: colors.success, marginTop: 8, fontWeight: '700' }}>Current rate: {saved}% on new bookings.</Text>}
      </Card>
      <Text style={s.muted}>
        Nothing is charged to customers and no payouts are made yet. This rate is a record for reporting until Razorpay is connected.
      </Text>
    </View>
  );
}
