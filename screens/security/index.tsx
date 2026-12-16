
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import SafeAreaView from '@/components/SafeAreaView';

const SecurityScreen = () => {
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  const handlePasswordChange = () => {
    Alert.alert(
      'Change Password',
      'Password change functionality will be connected to the authentication API.'
    );
  };

  const handleTwoFactor = (value: boolean) => {
    setTwoFactorEnabled(value);

    Alert.alert(
      'Two-Factor Authentication',
      value
        ? 'Please complete two-factor authentication setup.'
        : 'Please confirm your decision to disable two-factor authentication.'
    );
  };

  const handleBiometric = (value: boolean) => {
    setBiometricEnabled(value);

    Alert.alert(
      'Biometric Authentication',
      value
        ? 'Biometric authentication setup is required.'
        : 'Biometric authentication disabled.'
    );
  };

  const handleLogoutAll = () => {
    Alert.alert(
      'Sign out of all devices',
      'Are you sure you want to sign out of all active sessions?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Unavailable',
              'Connect this action to your backend session management API.'
            );
          },
        },
      ]
    );
  };

  const SecurityItem = ({
    icon,
    title,
    description,
    onPress,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    description: string;
    onPress: () => void;
  }) => (
    <Pressable
      onPress={onPress}
      className="mb-3 flex-row items-center rounded-xl bg-muted p-4"
    >
      <Ionicons name={icon} size={23} color="#64748b" />

      <View className="ml-4 flex-1">
        <Text className="font-semibold text-foreground">
          {title}
        </Text>

        <Text className="mt-1 text-sm text-muted-foreground">
          {description}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={20}
        color="#94a3b8"
      />
    </Pressable>
  );

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className='flex-1'>
        <View className="px-5 mt-7">

          {/* Header */}
          <View className="mt-6">
            <Text className="text-2xl font-bold text-foreground">
              Security
            </Text>

            <Text className="mt-1 text-sm text-muted-foreground">
              Manage your account security and authentication settings.
            </Text>
          </View>

          {/* Security Status */}
          <View className="mb-6 flex-row items-center rounded-xl bg-muted p-4">
            <Ionicons
              name="shield-checkmark"
              size={32}
              color="#16a34a"
            />

            <View className="ml-3 flex-1">
              <Text className="font-bold text-foreground">
                Account Protection
              </Text>

              <Text className="mt-1 text-sm text-muted-foreground">
                Keep your account credentials secure.
              </Text>
            </View>
          </View>

          {/* Authentication */}
          <Text className="mb-3 text-lg font-bold text-foreground">
            Authentication
          </Text>

          <SecurityItem
            icon="lock-closed-outline"
            title="Change Password"
            description="Update your account password."
            onPress={handlePasswordChange}
          />

          {/* Two Factor Authentication */}
          <View className="mb-3 flex-row items-center rounded-xl bg-muted p-4">
            <Ionicons
              name="shield-checkmark-outline"
              size={23}
              color="#64748b"
            />

            <View className="ml-4 flex-1">
              <Text className="font-semibold text-foreground">
                Two-Factor Authentication
              </Text>

              <Text className="mt-1 text-sm text-muted-foreground">
                Add an extra layer of account protection.
              </Text>
            </View>

            <Switch
              value={twoFactorEnabled}
              onValueChange={handleTwoFactor}
            />
          </View>

          {/* Biometric Authentication */}
          <View className="mb-6 flex-row items-center rounded-xl bg-muted p-4">
            <Ionicons
              name="finger-print-outline"
              size={23}
              color="#64748b"
            />

            <View className="ml-4 flex-1">
              <Text className="font-semibold text-foreground">
                Biometric Authentication
              </Text>

              <Text className="mt-1 text-sm text-muted-foreground">
                Use fingerprint or face recognition.
              </Text>
            </View>

            <Switch
              value={biometricEnabled}
              onValueChange={handleBiometric}
            />
          </View>

          {/* Session Management */}
          <Text className="mb-3 text-lg font-bold text-foreground">
            Session Management
          </Text>

          <SecurityItem
            icon="phone-portrait-outline"
            title="Active Sessions"
            description="Review devices connected to your account."
            onPress={() =>
              Alert.alert(
                'Active Sessions',
                'Connect this section to your backend session management API.'
              )
            }
          />

          <SecurityItem
            icon="log-out-outline"
            title="Sign Out of All Devices"
            description="End all active sessions across devices."
            onPress={handleLogoutAll}
          />

          {/* Security Advice */}
          <View className="mt-4 rounded-xl bg-muted p-4">
            <View className="flex-row items-center">
              <Ionicons
                name="information-circle-outline"
                size={22}
                color="#64748b"
              />

              <Text className="ml-2 font-semibold text-foreground">
                Security Tips
              </Text>
            </View>

            <Text className="mt-3 text-sm leading-6 text-muted-foreground">
              • Never share your password or authentication codes.
              {'\n'}• Use a strong and unique password.
              {'\n'}• Always sign out when using a shared device.
              {'\n'}• Report suspicious account activity immediately.
            </Text>
          </View>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SecurityScreen;
