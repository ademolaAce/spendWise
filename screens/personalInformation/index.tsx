
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View, ScrollView } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import SafeAreaView from '@/components/SafeAreaView';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import LogoutButton from '@/components/logout-button';

const UserInformationScreen = () => {
  const [username, setUsername] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const loadUser = async () => {
      try {
        const [
          storedUsername,
          storedUserId,
          storedPermissions,
        ] = await Promise.all([
          SecureStore.getItemAsync('username'),
          SecureStore.getItemAsync('user_id'),
          SecureStore.getItemAsync('permissions'),
        ]);

        if (!mounted) return;

        if (!storedUsername) {
          setError('No username found. Please sign in again.');
          return;
        }

        setUsername(storedUsername);
        setUserId(storedUserId);

        if (storedPermissions) {
          try {
            const parsedPermissions = JSON.parse(storedPermissions);

            if (Array.isArray(parsedPermissions)) {
              setPermissions(
                parsedPermissions.filter(
                  (permission): permission is string =>
                    typeof permission === 'string'
                )
              );
            }
          } catch {
            setError('Unable to read user permissions.');
          }
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load profile.'
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadUser();

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" />
        <Text className="mt-3 text-foreground">
          Loading profile...
        </Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center px-5">
        <Text className="text-destructive text-center">
          {error}
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1">
        <View className="px-5 mt-7">
          {/* User Information */}
          <View className="mt-7 items-center justify-center">
            <Avatar alt="User avatar" className="h-30 w-30">
              <AvatarFallback>
                <Text className="text-3xl font-bold text-foreground">
                  {username?.slice(0, 2).toUpperCase() || 'AA'}
                </Text>
              </AvatarFallback>
            </Avatar>

            <Text className="mt-3 text-lg font-semibold text-foreground">
              {username?.toUpperCase()}
            </Text>

            <Text className="text-lg text-foreground">
              User ID: {userId || 'N/A'}
            </Text>
          </View>

          {/* User Permissions */}
          <View className="mt-8">
            <Text className="text-xl font-bold text-foreground mb-4">
              User Permissions ({permissions.length})
            </Text>

            {permissions.length > 0 ? (
              permissions.map((permission, index) => (
                <View
                  key={`${permission}-${index}`}
                  className="mb-2 rounded-lg bg-muted p-3"
                >
                  <Text className="text-sm font-medium text-foreground">
                    {permission}
                  </Text>
                </View>
              ))
            ) : (
              <Text className="text-muted-foreground">
                No permissions found.
              </Text>
            )}
          </View>
        </View>
        <View className='p-5'>
        <LogoutButton />

        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default UserInformationScreen;
