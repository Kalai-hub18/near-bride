import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Field, s } from '../ui';
import { colors, radius, spacing } from '../../theme';

export const Card = ({ children }: { children: React.ReactNode }) => (
  <View style={{ backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, marginBottom: 10 }}>{children}</View>
);

export const Pill = ({ text, tone }: { text: string; tone: string }) => (
  <View style={{ backgroundColor: tone + '22', borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' }}>
    <Text style={{ color: tone, fontWeight: '800', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.4 }}>{text}</Text>
  </View>
);

export function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <View style={{ flexBasis: '47%', flexGrow: 1, backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md }}>
      <Text style={{ fontSize: 22, fontWeight: '800', color: colors.maroon }}>{value}</Text>
      <Text style={s.h3}>{label}</Text>
      {hint ? <Text style={[s.muted, { fontSize: 12 }]}>{hint}</Text> : null}
    </View>
  );
}

export interface ReasonAction {
  title: string;
  variant?: 'primary' | 'outline';
  /** Receives the typed note. Throw to show an error and keep the box open. */
  run: (note: string) => Promise<void>;
}

/** A button that opens a note field; each action then runs with that note. Used for decisions that need a recorded reason. */
export function ReasonBox({ openLabel, placeholder, actions, onDone }: {
  openLabel: string; placeholder: string; actions: ReasonAction[]; onDone: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');

  if (!open) return <Button title={openLabel} variant="outline" onPress={() => setOpen(true)} style={{ paddingVertical: 9, paddingHorizontal: 14 }} />;

  const go = async (a: ReasonAction) => {
    setBusy(a.title);
    setError('');
    try {
      await a.run(note);
      setOpen(false);
      setNote('');
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={{ width: '100%' }}>
      <Field label="Note" value={note} onChangeText={setNote} placeholder={placeholder} multiline style={{ minHeight: 70, textAlignVertical: 'top' }} />
      {error ? <Text style={{ color: colors.danger, marginBottom: 8 }}>{error}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {actions.map((a) => (
          <Button key={a.title} title={a.title} variant={a.variant ?? 'primary'} loading={busy === a.title}
            onPress={() => go(a)} style={{ paddingVertical: 9, paddingHorizontal: 14 }} />
        ))}
        <Button title="Cancel" variant="ghost" onPress={() => { setOpen(false); setError(''); }} style={{ paddingVertical: 9, paddingHorizontal: 14 }} />
      </View>
    </View>
  );
}

export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
export const day = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
