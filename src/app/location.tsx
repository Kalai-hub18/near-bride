import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Field, s } from '../components/ui';
import { useApp } from '../context/AppContext';
import { nearestLocality } from '../lib/geo';
import { colors, radius, spacing } from '../theme';

export default function LocationScreen() {
  const router = useRouter();
  const { localities, locality, setLocality, addLocality } = useApp();
  const [query, setQuery] = useState('');
  const [locating, setLocating] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newPin, setNewPin] = useState('');
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return localities;
    return localities.filter((l) => [l.name, l.city, l.pincode].some((v) => v.toLowerCase().includes(q)));
  }, [localities, query]);

  const choose = async (id: string) => {
    const l = localities.find((x) => x.id === id);
    if (!l) return;
    await setLocality(l);
    router.replace('/home');
  };

  const useCurrent = async () => {
    setLocating(true);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        Alert.alert('Location permission needed', 'Allow location access, or choose your area manually below.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      const near = nearestLocality({ lat: pos.coords.latitude, lng: pos.coords.longitude }, localities);
      if (!near) {
        Alert.alert('No supported area found', 'Please choose your area manually.');
        return;
      }
      await choose(near.id);
    } catch {
      Alert.alert('Could not get your location', 'Please choose your area manually.');
    } finally {
      setLocating(false);
    }
  };

  const submitNew = async () => {
    if (newName.trim().length < 2 || newCity.trim().length < 2) {
      setFormError('Enter a locality and city.');
      return;
    }
    if (newPin && !/^\d{6}$/.test(newPin)) {
      setFormError('PIN code must be 6 digits.');
      return;
    }
    setFormError('');
    try {
      // Coordinates unknown for hand-added places: distance-based ranking is skipped for them.
      const l = await addLocality({
        name: newName.trim(), city: newCity.trim(), pincode: newPin, coords: { lat: NaN, lng: NaN },
      });
      await choose(l.id);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Could not save location.');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, padding: spacing.lg }}>
      <Text style={s.h1}>Choose your location</Text>
      <Text style={[s.muted, { marginBottom: spacing.lg }]}>We match you with specialists who serve your area.</Text>
      <Button title="Use current location" icon="crosshairs-gps" variant="gold" onPress={useCurrent} loading={locating} style={{ marginBottom: spacing.md }} />
      <Field label="Search city, locality or PIN code" value={query} onChangeText={setQuery} placeholder="e.g. T. Nagar or 600017" />
      <FlatList
        data={filtered}
        keyExtractor={(l) => l.id}
        keyboardShouldPersistTaps="handled"
        style={{ flex: 1 }}
        ListEmptyComponent={<Text style={s.muted}>No match. Add it below.</Text>}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => choose(item.id)}
            style={{
              flexDirection: 'row', alignItems: 'center', padding: spacing.md, marginBottom: 8,
              backgroundColor: colors.white, borderRadius: radius.md,
              borderWidth: 1, borderColor: item.id === locality?.id ? colors.maroon : colors.border,
            }}
          >
            <MaterialCommunityIcons name="map-marker" size={20} color={colors.maroon} />
            <View style={{ marginLeft: 10, flex: 1 }}>
              <Text style={s.h3}>{item.name}</Text>
              <Text style={s.muted}>{item.city}{item.pincode ? ` · ${item.pincode}` : ''}{item.custom ? ' · added by you' : ''}</Text>
            </View>
          </Pressable>
        )}
        ListFooterComponent={
          <View style={{ marginTop: spacing.md }}>
            {adding ? (
              <View>
                <Field label="Locality" value={newName} onChangeText={setNewName} />
                <Field label="City" value={newCity} onChangeText={setNewCity} />
                <Field label="PIN code (optional)" value={newPin} onChangeText={setNewPin} keyboardType="number-pad" maxLength={6} />
                {formError ? <Text style={{ color: colors.danger, marginBottom: 8 }}>{formError}</Text> : null}
                <Button title="Save and use" onPress={submitNew} />
              </View>
            ) : (
              <Button title="Add a new location" variant="outline" icon="plus" onPress={() => setAdding(true)} />
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
}
