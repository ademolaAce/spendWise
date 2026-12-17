
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Text,
  View,
  Pressable,
  ScrollView,
  RefreshControl,
} from 'react-native';

import { router } from 'expo-router';

import {
  UserRound,
  ShieldCheck,
  Bell,
  Info,
  ChevronRight,
  Settings,
  LogOut,
  Building2,
} from 'lucide-react-native';

import SafeAreaView from '@/components/SafeAreaView';
import LogoutButton from '@/components/logout-button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getAuthData, getProfile } from '@/service/auth';
import type { ProfileData } from '@/interface/authInterface';

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadUser = useCallback(async () => {
    try {
      setError(null);

      const authData = await getAuthData();

      if (!authData.userId) {
        throw new Error('User session not found. Please sign in again.');
      }

      setUsername(authData.username);

      const result = await getProfile(authData.userId);

      setProfile(result);
    } catch (err) {
      console.error('Profile loading error:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load profile.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadUser();
  };

  const displayName = profile
    ? `${profile.firstname} ${profile.lastname}`.trim()
    : username || 'User';

  const initials = profile
    ? `${profile.firstname?.charAt(0) || ''}${profile.lastname?.charAt(0) || ''}`.toUpperCase()
    : username?.slice(0, 2).toUpperCase() || 'AA';

  const settings = [
    {
      title: 'Personal Information',
      subtitle: 'View your account details',
      Icon: UserRound,
      route: '/personal-information',
    },
    {
      title: 'Security',
      subtitle: 'Password and two-factor authentication',
      Icon: ShieldCheck,
      route: '/security',
    },
    {
      title: 'Notifications',
      subtitle: 'Manage your preferences',
      Icon: Bell,
      route: '/notifications',
    },
    {
      title: 'About',
      subtitle: 'App version and information',
      Icon: Info,
      route: '/about',
    },
  ];

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" />

        <Text className="mt-3 text-muted-foreground">
          Loading profile...
        </Text>
      </SafeAreaView>
    );
  }

  if (error && !profile) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background px-5">
        <UserRound size={40} color="#94A3B8" />

        <Text className="mt-4 text-center font-semibold text-foreground">
          Unable to load profile
        </Text>

        <Text className="mt-2 text-center text-sm text-muted-foreground">
          {error}
        </Text>

        <Pressable
          onPress={loadUser}
          className="mt-5 rounded-xl bg-primary px-6 py-3"
        >
          <Text className="font-semibold text-white">
            Try Again
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-8"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        }
      >

        {/* Header */}
        <View className="mt-4 mb-7 flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-foreground">
            My Profile
          </Text>

          <Pressable
            className="h-11 w-11 items-center justify-center rounded-full bg-muted"
            onPress={() => router.push('/settings')}
          >
            <Settings size={22} color="#64748B" />
          </Pressable>
        </View>

        {/* User Information */}
        <View className="mb-7 flex-row items-center gap-4">
          <Avatar alt="User avatar" className="h-20 w-20">
            <AvatarFallback>
              <Text className="text-xl font-bold text-foreground">
                {initials}
              </Text>
            </AvatarFallback>
          </Avatar>

          <View className="flex-1 gap-1">
            <Text
              className="text-xl font-bold text-foreground"
              numberOfLines={1}
            >
              {displayName}
            </Text>

            <Text className="text-sm text-muted-foreground">
              @{profile?.username || username}
            </Text>

            <View className="mt-1 flex-row items-center gap-2">
              <Building2 size={16} color="#64748B" />

              <Text
                className="flex-1 text-sm text-muted-foreground"
                numberOfLines={1}
              >
                {profile?.officeName || 'Ahead account'}
              </Text>
            </View>
          </View>
        </View>

        {/* Account Status */}
        {profile && (
          <View className="mb-5 flex-row items-center gap-2">
            <View
              className={`rounded-full px-3 py-1 ${
                profile.isEnabled && profile.isAccountNonLocked
                  ? 'bg-green-500/10'
                  : 'bg-destructive/10'
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  profile.isEnabled && profile.isAccountNonLocked
                    ? 'text-green-600'
                    : 'text-destructive'
                }`}
              >
                {profile.isEnabled && profile.isAccountNonLocked
                  ? 'Active Account'
                  : 'Account Restricted'}
              </Text>
            </View>

            {profile.selectedRoles?.[0] && (
              <Text
                className="text-xs text-muted-foreground"
                numberOfLines={1}
              >
                {profile.selectedRoles[0].name}
              </Text>
            )}
          </View>
        )}

        {/* Settings Menu */}
        <Card className="rounded-2xl border border-border bg-card">
          <CardContent className="px-4 py-1">

            {settings.map(({ title, subtitle, Icon, route }, index) => (
              <View key={title}>
                <Pressable
                  className="flex-row items-center gap-3 py-4"
                  onPress={() => router.push(route as never)}
                >
                  <View className="h-11 w-11 items-center justify-center rounded-xl bg-muted">
                    <Icon size={22} color="#6366F1" />
                  </View>

                  <View className="flex-1 gap-1">
                    <Text className="font-semibold text-foreground">
                      {title}
                    </Text>

                    <Text className="text-sm text-muted-foreground">
                      {subtitle}
                    </Text>
                  </View>

                  <ChevronRight size={20} color="#94A3B8" />
                </Pressable>

                {index < settings.length - 1 && (
                  <Separator className="bg-border" />
                )}
              </View>
            ))}

            <Separator className="bg-border" />

            {/* Logout */}
            <View className="flex-row items-center gap-3 py-4">
              <View className="h-11 w-11 items-center justify-center rounded-xl bg-destructive/10">
                <LogOut size={22} color="#E11D48" />
              </View>

              <View className="flex-1 gap-1">
                <Text className="font-semibold text-foreground">
                  Log Out
                </Text>

                <Text className="text-sm text-muted-foreground">
                  Sign out of your account
                </Text>
              </View>

              <LogoutButton />
            </View>

          </CardContent>
        </Card>

        {/* App Version */}
        <Text className="mt-5 text-center text-xs text-muted-foreground">
          Ahead Portal v1.0.0
        </Text>

        {error && (
          <Text className="mt-3 text-center text-xs text-destructive">
            {error}
          </Text>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}
