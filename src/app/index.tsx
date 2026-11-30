import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useApp } from '../context/AppContext';
import { colors } from '../theme';

export default function Entry() {
  const { ready, seenOnboarding, user, locality } = useApp();
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.maroon} />
      </View>
    );
  }
  if (!seenOnboarding) return <Redirect href="/onboarding" />;
  if (!user) return <Redirect href="/login" />;
  if (user.role === 'admin') return <Redirect href="/admin" />;
  if (user.role === 'provider') return <Redirect href="/dashboard" />;
  if (!locality) return <Redirect href="/location" />;
  return <Redirect href="/home" />;
}
