import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Button, Field, SectionTitle, s } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { colors, radius, spacing } from '../../theme';

export default function Profile() {
  const router = useRouter();
  const { user, signOut, addresses, saveAddress, removeAddress, localities, locality } = useApp();
  const [label, setLabel] = useState('');
  const [line, setLine] = useState('');
  const [err, setErr] = useState('');

  const add = async () => {
    if (!label.trim() || line.trim().length < 5) { setErr('Add a label and a full address.'); return; }
    if (!locality) { setErr('Select a location first.'); return; }
    setErr('');
    await saveAddress({ label: label.trim(), line: line.trim(), localityId: locality.id });
    setLabel(''); setLine('');
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xl }}>
          <Avatar name={user?.name ?? 'N B'} size={64} />
          <View style={{ marginLeft: spacing.md }}>
            <Text style={s.h2}>{user?.name}</Text>
            <Text style={s.muted}>{user?.email}</Text>
            <Text style={[s.muted, { textTransform: 'capitalize' }]}>{user?.role}</Text>
          </View>
        </View>

        <SectionTitle title="Saved addresses" />
        {addresses.length === 0 && <Text style={[s.muted, { marginBottom: spacing.md }]}>No saved addresses yet.</Text>}
        {addresses.map((a) => (
          <View key={a.id} style={{ backgroundColor: colors.white, padding: spacing.md, borderRadius: radius.md, marginBottom: 8 }}>
            <Text style={s.h3}>{a.label}</Text>
            <Text style={s.muted}>{a.line}, {localities.find((l) => l.id === a.localityId)?.name}</Text>
            <Text style={{ color: colors.danger, marginTop: 6, fontWeight: '600' }} onPress={() => removeAddress(a.id)}>Remove</Text>
          </View>
        ))}
        <View style={{ marginTop: spacing.md }}>
          <Field label="Label" value={label} onChangeText={setLabel} placeholder="Home, Venue, Mom's house" />
          <Field label={`Address in ${locality?.name ?? 'selected area'}`} value={line} onChangeText={setLine} />
          {err ? <Text style={{ color: colors.danger, marginBottom: 8 }}>{err}</Text> : null}
          <Button title="Save address" variant="outline" onPress={add} />
        </View>

        <View style={{ marginTop: spacing.xl, gap: 12 }}>
          <Button title="Change location" variant="outline" icon="map-marker" onPress={() => router.push('/location')} />
          <Button title="Log out" onPress={async () => { await signOut(); router.replace('/login'); }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
