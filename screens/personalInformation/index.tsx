
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';

import SafeAreaView from '@/components/SafeAreaView';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import LogoutButton from '@/components/logout-button';

import { getAuthData, getProfile } from '@/service/auth';
import type { ProfileData } from '@/interface/authInterface';

const UserInformationScreen = () => {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    try {
      setError(null);

      const authData = await getAuthData();

      if (!authData.userId) {
        throw new Error('User ID not found. Please log in again.');
      }

      setPermissions(authData.permissions ?? []);

      const result = await getProfile(authData.userId);

      setProfile(result);
    } catch (err) {
      console.error('Profile error:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load profile information.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadProfile();
  };

  const getInitials = () => {
    if (!profile) return 'AA';

    return `${profile.firstname?.charAt(0) ?? ''}${profile.lastname?.charAt(0) ?? ''}`.toUpperCase();
  };

  const InfoItem = ({
    label,
    value,
  }: {
    label: string;
    value?: string | number | boolean | null;
  }) => (
    <View className="flex-row items-center justify-between py-3 border-b border-border">
      <Text className="text-sm text-muted-foreground flex-1">
        {label}
      </Text>

      <Text className="text-sm font-semibold text-foreground text-right flex-1">
        {typeof value === 'boolean'
          ? value ? 'Yes' : 'No'
          : value !== undefined && value !== null && value !== ''
            ? String(value)
            : 'N/A'}
      </Text>
    </View>
  );

  const Section = ({
    title,
    children,
  }: {
    title: string;
    children: React.ReactNode;
  }) => (
    <View className="mb-7">
      <Text className="text-lg font-bold text-foreground mb-3">
        {title}
      </Text>

      <View className="rounded-xl border border-border bg-card px-4">
        {children}
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" />

        <Text className="mt-3 text-muted-foreground">
          Loading profile...
        </Text>
      </SafeAreaView>
    );
  }

  if (error && !profile) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center px-5">
        <Text className="text-destructive text-center">
          {error}
        </Text>

        <Text
          onPress={handleRefresh}
          className="mt-4 text-primary font-semibold"
        >
          Try Again
        </Text>
      </SafeAreaView>
    );
  }

  if (!profile) return null;

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pt-7 pb-10"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        }
      >

        {/* Profile Header */}
        <View className="items-center mb-8">
          <Avatar alt="User avatar" className="h-28 w-28">
            <AvatarFallback>
              <Text className="text-5xl font-bold text-foreground">
                {getInitials()}
              </Text>
            </AvatarFallback>
          </Avatar>

          <Text className="mt-4 text-2xl font-bold text-foreground">
            {profile.firstname} {profile.lastname}
          </Text>

          <Text className="text-sm text-muted-foreground mt-1">
            @{profile.username}
          </Text>

          <Text className="text-sm text-muted-foreground">
            {profile.email}
          </Text>
        </View>

        {/* Personal Information */}
        <Section title="Personal Information">
          <InfoItem label="First Name" value={profile.firstname} />
          <InfoItem label="Last Name" value={profile.lastname} />
          <InfoItem label="Username" value={profile.username} />
          <InfoItem label="Email Address" value={profile.email} />
          <InfoItem label="User ID" value={profile.id} />
          <InfoItem
            label="External ID"
            value={profile.staff?.externalId}
          />
          <InfoItem label="Self-Service User" value={profile.isSelfServiceUser} />
        </Section>

        {/* Account Information */}
        {/* <Section title="Account Information">
          <InfoItem label="Office" value={profile.officeName} />
          <InfoItem label="Office ID" value={profile.officeId} />
          <InfoItem label="Account Enabled" value={profile.isEnabled} />
          <InfoItem label="Account Non-Locked" value={profile.isAccountNonLocked} />
          <InfoItem label="Self-Service User" value={profile.isSelfServiceUser} />
          <InfoItem label="Password Never Expires" value={profile.passwordNeverExpires} />
        </Section> */}

        {/* Staff Information */}
        {/* <Section title="Staff Information">
          <InfoItem
            label="Staff Name"
            value={profile.staff?.displayName}
          />

          <InfoItem
            label="Staff ID"
            value={profile.staff?.id}
          />

          <InfoItem
            label="Mobile Number"
            value={profile.staff?.mobileNo}
          />

          <InfoItem
            label="External ID"
            value={profile.staff?.externalId}
          />

          <InfoItem
            label="Staff Office"
            value={profile.staff?.officeName}
          />

          <InfoItem
            label="Joining Date"
            value={profile.staff?.joiningDate}
          />

          <InfoItem
            label="Active Staff"
            value={profile.staff?.isActive}
          />

          <InfoItem
            label="Loan Officer"
            value={profile.staff?.isLoanOfficer}
          />
        </Section> */}

        {/* Assigned Roles */}
        <View className="mb-7">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-bold text-foreground">
              Assigned Roles
            </Text>

            <Text className="text-sm text-muted-foreground">
              {profile.selectedRoles?.length ?? 0} roles
            </Text>
          </View>

          <View className="rounded-xl border border-border bg-card p-4">
            {profile.selectedRoles?.length ? (
              profile.selectedRoles.map((role) => (
                <View
                  key={role.id}
                  className="mb-3 last:mb-0"
                >
                  <Text className="font-semibold text-sm text-foreground">
                    {role.name}
                  </Text>

                  {role.description ? (
                    <Text className="text-xs text-muted-foreground mt-1">
                      {role.description}
                    </Text>
                  ) : null}
                </View>
              ))
            ) : (
              <Text className="text-sm text-muted-foreground">
                No assigned roles found.
              </Text>
            )}
          </View>
        </View>

        {/* Permissions */}
        {/* <View className="mb-7">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-lg font-bold text-foreground">
              Permissions
            </Text>

            <Text className="text-sm text-muted-foreground">
              {permissions.length} permissions
            </Text>
          </View>

          <View className="rounded-xl border border-border bg-card p-4">
            {permissions.length ? (
              permissions.map((permission, index) => (
                <Text
                  key={`${permission}-${index}`}
                  className="text-sm text-foreground py-2"
                >
                  • {permission.replace(/_/g, ' ')}
                </Text>
              ))
            ) : (
              <Text className="text-sm text-muted-foreground">
                No permissions found.
              </Text>
            )}
          </View>
        </View> */}

        {/* Error notice */}
        {error && (
          <Text className="text-sm text-destructive mb-4">
            {error}
          </Text>
        )}

        {/* Logout */}
        <View className="mt-2">
          <LogoutButton />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

export default UserInformationScreen;
