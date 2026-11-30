import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/ui';
import { useApp } from '../context/AppContext';
import { colors, spacing } from '../theme';

export default function Onboarding() {
  const router = useRouter();
  const { finishOnboarding } = useApp();
  const go = async (to: '/login' | '/register') => {
    await finishOnboarding();
    router.replace(to);
  };
  return (
    <SafeAreaView style={st.wrap}>
      <View style={st.hero}>
        <View style={st.logo}>
          <MaterialCommunityIcons name="ring" size={44} color={colors.gold} />
        </View>
        <Text style={st.brand}>NearBride</Text>
        <Text style={st.tagline}>Your Wedding. Your Style. Your Nearby Experts.</Text>
      </View>
      <View style={{ padding: spacing.xl }}>
        <Text style={st.intro}>
          Discover independent bridal makeup artists, saree pleating and draping specialists, hairstylists and
          mehendi artists who work in your neighbourhood. Compare, book and plan every wedding moment.
        </Text>
        <Button title="Create Account" variant="gold" onPress={() => go('/register')} style={{ marginBottom: 12 }} />
        <Button title="I already have an account" variant="outline" onPress={() => go('/login')} />
      </View>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.ivory, justifyContent: 'space-between' },
  hero: {
    flex: 1, backgroundColor: colors.maroon, alignItems: 'center', justifyContent: 'center',
    borderBottomLeftRadius: 40, borderBottomRightRadius: 40, padding: spacing.xl,
  },
  logo: {
    width: 88, height: 88, borderRadius: 44, borderWidth: 2, borderColor: colors.gold,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  brand: { fontSize: 38, fontWeight: '800', color: colors.ivory, letterSpacing: 1 },
  tagline: { color: colors.rose, marginTop: 8, textAlign: 'center', fontSize: 15 },
  intro: { color: colors.charcoal, lineHeight: 22, marginBottom: spacing.xl, textAlign: 'center' },
});
