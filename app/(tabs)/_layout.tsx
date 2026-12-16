import { Tabs } from 'expo-router';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { red } from 'react-native-reanimated/lib/typescript/Colors';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#F9FAFB',
        },
        tabBarActiveTintColor: 'red',
        tabBarInactiveTintColor: '#9CA3AF',
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ size, color }) => (
            <Ionicons
              name="home"
              size={20}
              color={'blue'}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="report"
        options={{
          title: 'Reports',
          tabBarIcon: ({ size, color }) => (
            <Ionicons
              name="bar-chart"
              size={20}
              color={'black'}
            />
          ),
        }}
      />
    </Tabs>
  );
}