import React from 'react';
import { Redirect, Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';
import { colors } from '../../theme';

type Icon = React.ComponentProps<typeof MaterialCommunityIcons>['name'];
const tab = (name: string, title: string, icon: Icon) => (
  <Tabs.Screen
    name={name}
    options={{ title, tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name={icon} color={color as string} size={size} /> }}
  />
);

export default function TabsLayout() {
  const { ready, user } = useApp();
  if (ready && !user) return <Redirect href="/login" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.maroon,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border, height: 62, paddingBottom: 8, paddingTop: 6 },
        tabBarLabelStyle: { fontWeight: '600', fontSize: 11 },
      }}
    >
      {tab('home', 'Home', 'home-heart')}
      {tab('explore', 'Services', 'view-grid-outline')}
      {tab('bookings', 'Bookings', 'calendar-heart')}
      {tab('profile', 'Profile', 'account-outline')}
    </Tabs>
  );
}
