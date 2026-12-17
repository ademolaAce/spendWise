
import '@/global.css';

import React from 'react';
import { Stack } from 'expo-router';
import { ThemeProvider } from 'expo-router/react-navigation';
import { StatusBar } from 'expo-status-bar';
import { PortalHost } from '@rn-primitives/portal';
import { useColorScheme } from 'nativewind';

import { NAV_THEME } from '@/lib/theme';

export default function RootLayout() {
  const { colorScheme } = useColorScheme();

  const resolvedColorScheme =
    colorScheme === 'dark' ? 'dark' : 'light';

  const theme = NAV_THEME[resolvedColorScheme];

  return (
    <ThemeProvider value={theme}>
      <StatusBar
        style={resolvedColorScheme === 'dark' ? 'light' : 'dark'}
        backgroundColor={theme.colors.background}
      />

      <Stack
        screenOptions={{
          headerShown: false,
          headerBackTitle: 'Back',
          headerTintColor: theme.colors.primary,
          headerStyle: {
            backgroundColor: theme.colors.background,
          },
          headerTitleStyle: {
            color: theme.colors.text,
            fontWeight: '600',
          },
          contentStyle: {
            backgroundColor: theme.colors.background,
          },
          animation: 'slide_from_right',
        }}
      >
        {/* Authentication */}
        <Stack.Screen
          name="(auth)"
          options={{
            headerShown: false,
          }}
        />

        {/* Main Tab Navigation */}
        <Stack.Screen
          name="(tabs)"
          options={{
            headerShown: false,
          }}
        />

        {/* Report Details */}
        <Stack.Screen
          name="report/[id]"
          options={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />

        {/* Personal Information */}
        <Stack.Screen
          name="personal-information"
          options={{
            title: 'Personal Information',
          }}
        />

        {/* Security */}
        <Stack.Screen
          name="security"
          options={{
            title: 'Security',
          }}
        />

        {/* Notifications */}
        <Stack.Screen
          name="notifications"
          options={{
            title: 'Notifications',
          }}
        />

        {/* About */}
        <Stack.Screen
          name="about"
          options={{
            title: 'About Ahead Portal',
          }}
        />

        {/* Settings */}
        <Stack.Screen
          name="settings"
          options={{
            title: 'Settings',
          }}
        />
      </Stack>

      <PortalHost />
    </ThemeProvider>
  );
}
