
import * as SecureStore from 'expo-secure-store';

import type {
  LoginData,
  AuthenticationResponse,
  AuthenticationErrorResponse,
  AuthData,
  ProfileData,
} from '@/interface/authInterface';
import { Alert } from 'react-native';

const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '');

const SESSION_ID_KEY = 'session_id';
const USERNAME_KEY = 'username';
const USER_ID_KEY = 'user_id';
const OFFICE_ID_KEY = 'office_id';
const STAFF_ID_KEY = 'staff_id';
const PERMISSIONS_KEY = 'permissions';

export async function login(
  username: string,
  password: string
): Promise<AuthenticationResponse> {
  if (!API_URL) {
    throw new Error('API URL is not configured.');
  }

  const response = await fetch(`${API_URL}/authentication`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Fineract-Platform-TenantId': 'default',
      'X-API-Key': process.env.EXPO_PUBLIC_API_KEY || '',
    },
    body: JSON.stringify({
      username,
      password,
    }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    const error = result as AuthenticationErrorResponse;

    throw new Error(
      error.errors?.defaultUserMessage ||
      error.errors?.developerMessage ||
      error.errors?.detail ||
      error.message ||
      'Unable to authenticate.'
    );
  }

  const authResponse = result as AuthenticationResponse;
  const authData = authResponse.data;

  if (!authData?.session_id || !authData?.userId) {
    throw new Error('Invalid authentication response.');
  }

  console.log('Authentication successful:', {
    username: authData.username,
    userId: authData.userId,
    permissions: authData.permissions,
  });

  if (!authData.isTwoFactorAuthenticationRequired) {
    await saveAuthData(authData);
  }

  return authResponse;
}

export async function saveAuthData(
  data: LoginData
): Promise<void> {
  const permissions = Array.isArray(data.permissions)
    ? data.permissions
    : [];

  await Promise.all([
    SecureStore.setItemAsync(SESSION_ID_KEY, data.session_id),
    SecureStore.setItemAsync(USERNAME_KEY, data.username),
    SecureStore.setItemAsync(USER_ID_KEY, String(data.userId)),
    SecureStore.setItemAsync(OFFICE_ID_KEY, String(data.officeId)),
    SecureStore.setItemAsync(STAFF_ID_KEY, String(data.staffId)),
    SecureStore.setItemAsync(
      PERMISSIONS_KEY,
      JSON.stringify(permissions)
    ),
  ]);
}

export async function getAuthData(): Promise<AuthData> {
  const [
    sessionId,
    username,
    userId,
    officeId,
    staffId,
    storedPermissions,
  ] = await Promise.all([
    SecureStore.getItemAsync(SESSION_ID_KEY),
    SecureStore.getItemAsync(USERNAME_KEY),
    SecureStore.getItemAsync(USER_ID_KEY),
    SecureStore.getItemAsync(OFFICE_ID_KEY),
    SecureStore.getItemAsync(STAFF_ID_KEY),
    SecureStore.getItemAsync(PERMISSIONS_KEY),
  ]);

  let permissions: string[] = [];

  try {
    const parsed = storedPermissions
      ? JSON.parse(storedPermissions)
      : [];

    permissions = Array.isArray(parsed)
      ? parsed.filter(
          (permission): permission is string =>
            typeof permission === 'string'
        )
      : [];
  } catch {
    permissions = [];
  }

  return {
    sessionId,
    username,
    userId,
    officeId,
    staffId,
    permissions,
  };
}

export async function getPermissions(): Promise<string[]> {
  const authData = await getAuthData();
  return authData.permissions ?? [];
}

export async function hasPermission(
  permission: string
): Promise<boolean> {
  const permissions = await getPermissions();

  return (
    permissions.includes('ALL_FUNCTIONS') ||
    permissions.includes(permission)
  );
}

export async function logout(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(SESSION_ID_KEY),
    SecureStore.deleteItemAsync(USERNAME_KEY),
    SecureStore.deleteItemAsync(USER_ID_KEY),
    SecureStore.deleteItemAsync(OFFICE_ID_KEY),
    SecureStore.deleteItemAsync(STAFF_ID_KEY),
    SecureStore.deleteItemAsync(PERMISSIONS_KEY),
  ]);
}

export async function forgetPassword(
  username: string
): Promise<unknown> {
  if (!API_URL) {
    throw new Error('API URL is not configured.');
  }

  const response = await fetch(
    `${API_URL}/password/forgot-password`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Fineract-Platform-TenantId': 'default',
        'X-API-Key': process.env.EXPO_PUBLIC_API_KEY || '',
      },
      body: JSON.stringify({ username }),
    }
  );

  const result = await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message || 'Unable to reset password.'
    );
  }

  return result;
}


export async function getProfile(
  id: string
): Promise<ProfileData> {
  if (!API_URL) {
    throw new Error('API URL is not configured.');
  }

  if (!id) {
    throw new Error('User ID is missing.');
  }

  const sessionId = await SecureStore.getItemAsync(
    SESSION_ID_KEY
  );

  if (!sessionId) {
    throw new Error('Session expired. Please log in again.');
  }

  const response = await fetch(
    `${API_URL}/users/${encodeURIComponent(id)}`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'Fineract-Platform-TenantId': 'default',
        'X-API-Key': process.env.EXPO_PUBLIC_API_KEY || '',
        'X-Session-ID': sessionId,
      },
    }
  );

  const result = await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message ||
      result.errors?.defaultUserMessage ||
      'Unable to load user profile.'
    );
  }

  return result.data ?? result;
}

export async function changePassword(
  newPassword: string,
  confirmNewPassword: string
): Promise<void> {
  if (!API_URL) {
    throw new Error('API URL is not configured.');
  }

  if (!newPassword) {
    throw new Error('Please enter a new password.');
  }

  if (newPassword !== confirmNewPassword) {
    throw new Error('Your new password and confirmation do not match.');
  }

  const [id, sessionId] = await Promise.all([
    SecureStore.getItemAsync(USER_ID_KEY),
    SecureStore.getItemAsync(SESSION_ID_KEY),
  ]);

  if (!id) {
    throw new Error('User ID not found. Please log in again.');
  }

  if (!sessionId) {
    throw new Error('Session expired. Please log in again.');
  }

  const response = await fetch(`${API_URL}/users/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'Fineract-Platform-TenantId': 'default',
      'X-API-Key': process.env.EXPO_PUBLIC_API_KEY || '',
      'X-Session-ID': sessionId,
    },
    body: JSON.stringify({
      password: newPassword,
      repeatPassword: confirmNewPassword,
    }),
  });

  const result = await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message ||
        result.errors?.defaultUserMessage ||
        'Unable to change password.'
    );
  }
}