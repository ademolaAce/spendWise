
import React, { useCallback, useState } from 'react';
import * as DialogPrimitive from '@rn-primitives/dialog';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import SafeAreaView from '@/components/SafeAreaView';
import { changePassword, logout } from '@/service/auth';

type SecurityItemProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  onPress: () => void;
  destructive?: boolean;
  loading?: boolean;
};

const SecurityItem = ({
  icon,
  title,
  description,
  onPress,
  destructive = false,
  loading = false,
}: SecurityItemProps) => (
  <Pressable
    onPress={onPress}
    disabled={loading}
    className="mb-3 flex-row items-center rounded-xl bg-muted p-4 active:opacity-70"
  >
    <View
      className={`h-11 w-11 items-center justify-center rounded-xl ${
        destructive ? 'bg-destructive/10' : 'bg-background'
      }`}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#E11D48" />
      ) : (
        <Ionicons
          name={icon}
          size={23}
          color={destructive ? '#E11D48' : '#64748B'}
        />
      )}
    </View>

    <View className="ml-4 flex-1">
      <Text
        className={`font-semibold ${
          destructive ? 'text-destructive' : 'text-foreground'
        }`}
      >
        {title}
      </Text>

      <Text className="mt-1 text-sm text-muted-foreground">
        {description}
      </Text>
    </View>

    <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
  </Pressable>
);

type PasswordFieldProps = {
  label: string;
  value: string;
  placeholder: string;
  visible: boolean;
  onChangeText: (value: string) => void;
  onToggleVisibility: () => void;
};

const PasswordField = ({
  label,
  value,
  placeholder,
  visible,
  onChangeText,
  onToggleVisibility,
}: PasswordFieldProps) => (
  <View>
    <Text className="mb-2 text-sm font-medium text-foreground">
      {label}
    </Text>

    <View className="flex-row items-center rounded-xl border border-border bg-background px-4">
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        secureTextEntry={!visible}
        autoCapitalize="none"
        autoCorrect={false}
        className="flex-1 py-3 text-foreground"
      />

      <Pressable onPress={onToggleVisibility} hitSlop={10}>
        <Ionicons
          name={visible ? 'eye-off-outline' : 'eye-outline'}
          size={21}
          color="#64748B"
        />
      </Pressable>
    </View>
  </View>
);

const SecurityScreen = () => {
  // Dialog state
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);

  // Password values
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Password visibility
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Loading states
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Reset password form
  const resetPasswordFields = () => {
    setNewPassword('');
    setConfirmPassword('');

    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const handlePasswordDialogChange = (open: boolean) => {
    setPasswordDialogOpen(open);

    if (!open) {
      resetPasswordFields();
    }
  };

  // Open password dialog
  const handlePasswordChange = () => {
    setPasswordDialogOpen(true);
  };

  // Validate password form
const handleSubmitPassword = useCallback(async () => {
  if (isUpdatingPassword) return;

  if (!newPassword || !confirmPassword) {
    Alert.alert('Validation Error', 'Please complete all password fields.');
    return;
  }

  if (newPassword.length < 8) {
    Alert.alert(
      'Invalid Password',
      'Your new password must contain at least 8 characters.'
    );
    return;
  }

  if (newPassword !== confirmPassword) {
    Alert.alert(
      'Password Mismatch',
      'Your new password and confirmation do not match.'
    );
    return;
  }

  try {
    setIsUpdatingPassword(true);

    await changePassword(newPassword, confirmPassword);

    handlePasswordDialogChange(false); // closes dialog and clears fields
    Alert.alert('Success', 'Your password has been updated.');
  } catch (error) {
    Alert.alert(
      'Update Failed',
      error instanceof Error
        ? error.message
        : 'Unable to update your password. Please try again.'
    );
  } finally {
    setIsUpdatingPassword(false);
  }
}, [newPassword, confirmPassword, isUpdatingPassword]);

  // Two-factor authentication
  const handleTwoFactor = () => {
    Alert.alert(
      'Two-Factor Authentication',
      'Two-factor authentication settings must be connected to your authentication API before they can be changed.'
    );
  };

  // Logout
  const performLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);

      await logout();

      router.replace('/(auth)');
    } catch (error) {
      console.error('Logout error:', error);

      Alert.alert(
        'Logout Failed',
        'Unable to sign out. Please try again.'
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of this device?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: performLogout,
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-10"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mb-7 mt-6">
          <Text className="text-2xl font-bold text-foreground">
            Security
          </Text>

          <Text className="mt-1 text-sm leading-5 text-muted-foreground">
            Manage your account security and authentication settings.
          </Text>
        </View>

        {/* Security Status */}
        <View className="mb-7 flex-row items-center rounded-2xl border border-border bg-card p-4">
          <View className="h-12 w-12 items-center justify-center rounded-xl bg-green-500/10">
            <Ionicons
              name="shield-checkmark"
              size={28}
              color="#16A34A"
            />
          </View>

          <View className="ml-3 flex-1">
            <Text className="font-bold text-foreground">
              Account Protection
            </Text>

            <Text className="mt-1 text-sm text-muted-foreground">
              Keep your credentials and account information secure.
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

        {/* Two-Factor Authentication */}
        <View className="mb-7 flex-row items-center rounded-xl bg-muted p-4">
          <View className="h-11 w-11 items-center justify-center rounded-xl bg-background">
            <Ionicons
              name="shield-checkmark-outline"
              size={23}
              color="#64748B"
            />
          </View>

          <View className="ml-4 flex-1">
            <Text className="font-semibold text-foreground">
              Two-Factor Authentication
            </Text>

            <Text className="mt-1 text-sm text-muted-foreground">
              Configure additional account protection.
            </Text>
          </View>

          <Pressable
            onPress={handleTwoFactor}
            className="rounded-lg bg-background px-3 py-2"
          >
            <Text className="text-xs font-semibold text-primary">
              Configure
            </Text>
          </Pressable>
        </View>

        {/* Session Management */}
        <Text className="mb-3 text-lg font-bold text-foreground">
          Session Management
        </Text>

        <SecurityItem
          icon="log-out-outline"
          title="Sign Out"
          description={
            isLoggingOut
              ? 'Signing out...'
              : 'End your current session on this device.'
          }
          onPress={handleLogout}
          destructive
          loading={isLoggingOut}
        />

        {/* Security Tips */}
        <View className="mt-4 rounded-xl border border-border bg-card p-4">
          <View className="flex-row items-center">
            <Ionicons
              name="information-circle-outline"
              size={22}
              color="#64748B"
            />

            <Text className="ml-2 font-semibold text-foreground">
              Security Tips
            </Text>
          </View>

          <View className="mt-3 gap-3">
            <View className="flex-row items-start">
              <Ionicons
                name="checkmark-circle-outline"
                size={17}
                color="#16A34A"
                style={{ marginTop: 2 }}
              />
              <Text className="ml-2 flex-1 text-sm leading-5 text-muted-foreground">
                Never share your password or authentication codes.
              </Text>
            </View>

            <View className="flex-row items-start">
              <Ionicons
                name="checkmark-circle-outline"
                size={17}
                color="#16A34A"
                style={{ marginTop: 2 }}
              />
              <Text className="ml-2 flex-1 text-sm leading-5 text-muted-foreground">
                Use a strong and unique password.
              </Text>
            </View>

            <View className="flex-row items-start">
              <Ionicons
                name="checkmark-circle-outline"
                size={17}
                color="#16A34A"
                style={{ marginTop: 2 }}
              />
              <Text className="ml-2 flex-1 text-sm leading-5 text-muted-foreground">
                Always sign out when using a shared device.
              </Text>
            </View>

            <View className="flex-row items-start">
              <Ionicons
                name="checkmark-circle-outline"
                size={17}
                color="#16A34A"
                style={{ marginTop: 2 }}
              />
              <Text className="ml-2 flex-1 text-sm leading-5 text-muted-foreground">
                Report suspicious account activity immediately.
              </Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <Text className="mt-6 text-center text-xs text-muted-foreground">
          Ahead Portal Security
        </Text>
      </ScrollView>

      {/* Change Password Dialog */}
      <DialogPrimitive.Root
        open={passwordDialogOpen}
        onOpenChange={handlePasswordDialogChange}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="absolute inset-0 bg-black/50" />

          <DialogPrimitive.Content className="absolute left-5 right-5 top-1/2 -translate-y-1/2 rounded-2xl border border-border bg-background p-5 shadow-xl">
            <DialogPrimitive.Title className="text-xl font-bold text-foreground">
              <Text>Change Password</Text>
            </DialogPrimitive.Title>

            <DialogPrimitive.Description className="mb-5 mt-2 text-sm leading-5 text-muted-foreground">
              <Text>Enter your current password and choose a new secure password.</Text>
            </DialogPrimitive.Description>

            <View className="gap-4">
              <PasswordField
                label="New Password"
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Enter new password"
                visible={showNewPassword}
                onToggleVisibility={() =>
                  setShowNewPassword((previous) => !previous)
                }
              />

              <PasswordField
                label="Confirm New Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm new password"
                visible={showConfirmPassword}
                onToggleVisibility={() =>
                  setShowConfirmPassword((previous) => !previous)
                }
              />

              <Text className="text-xs text-muted-foreground">
                Your new password must contain at least 8 characters.
              </Text>
            </View>

            {/* Dialog Actions */}
            <View className="mt-6 flex-row gap-3">
              <Pressable
                onPress={() => handlePasswordDialogChange(false)}
                disabled={isUpdatingPassword}
                className="flex-1 items-center rounded-xl border border-border p-3"
              >
                <Text className="font-semibold text-foreground">
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                onPress={handleSubmitPassword}
                disabled={isUpdatingPassword}
                className="flex-1 flex-row items-center justify-center rounded-xl bg-primary p-3"
              >
                {isUpdatingPassword && (
                  <ActivityIndicator
                    size="small"
                    color="#FFFFFF"
                    className="mr-2"
                  />
                )}

                <Text className="font-semibold text-primary-foreground">
                  Update Password
                </Text>
              </Pressable>
            </View>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </SafeAreaView>
  );
};

export default SecurityScreen;
