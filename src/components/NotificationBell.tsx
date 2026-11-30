import React, { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { unreadCount } from '../services/notifications';
import { colors } from '../theme';

/** Bell icon with an unread badge. Refreshes whenever the screen it sits on regains focus. */
export function NotificationBell() {
  const router = useRouter();
  const { user } = useApp();
  const [n, setN] = useState(0);
  useFocusEffect(useCallback(() => {
    if (user) unreadCount(user).then(setN).catch(() => setN(0));
  }, [user]));
  return (
    <Pressable
      onPress={() => router.push('/notifications')}
      accessibilityRole="button"
      accessibilityLabel={n > 0 ? `Notifications, ${n} unread` : 'Notifications'}
      hitSlop={10}
      style={{ padding: 6 }}
    >
      <MaterialCommunityIcons name="bell-outline" size={26} color={colors.maroon} />
      {n > 0 && (
        <View style={{ position: 'absolute', top: 0, right: 0, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}>
          <Text style={{ color: colors.white, fontSize: 10, fontWeight: '800' }}>{n > 9 ? '9+' : n}</Text>
        </View>
      )}
    </Pressable>
  );
}
