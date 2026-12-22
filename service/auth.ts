import * as SecureStore from 'expo-secure-store';

import type {
  LoginData,
  AuthenticationResponse,
  AuthData,
  ProfileData,
} from '@/interface/authInterface';

const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '');

const KEYS = {
  sessionId: 'session_id',
  username: 'username',
  userId: 'user_id',
  officeId: 'office_id',
  staffId: 'staff_id',
  permissions: 'permissions',
} as const;

export class SessionExpiredError extends Error {
  constructor() {
    super('Session expired. Please log in again.');
    this.name = 'SessionExpiredError';
  }
}

type ApiBody = {
  success?: boolean;
  message?: string;
  data?: unknown;
  errors?: {
    defaultUserMessage?: string;
    developerMessage?: string;
    detail?: string;
  };
};

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT';
  body?: unknown;
  sessionId?: string;
  fallbackError: string;
};

async function apiRequest(
  path: string,
  { method = 'GET', body, sessionId, fallbackError }: RequestOptions
): Promise<ApiBody | null> {
  if (!API_URL) {
    throw new Error('API URL is not configured.');
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Fineract-Platform-TenantId': 'default',
    'X-API-Key': process.env.EXPO_PUBLIC_API_KEY || '',
  };

  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (sessionId) headers['X-Session-ID'] = sessionId;

  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error('Unable to reach the server. Check your connection.');
  }

  // A 401 only means "expired" when a session was sent (not at login).
  if (response.status === 401 && sessionId) {
    await logout();
    throw new SessionExpiredError();
  }

  // Empty or HTML responses (e.g. a 502 page) become null.
  const result: ApiBody | null = await response.json().catch(() => null);

  if (!response.ok || result?.success === false) {
    throw new Error(
      result?.errors?.defaultUserMessage ||
        result?.errors?.developerMessage ||
        result?.errors?.detail ||
        result?.message ||
        fallbackError
    );
  }

  return result;
}

async function requireSessionId(): Promise<string> {
  const sessionId = await SecureStore.getItemAsync(KEYS.sessionId);

  if (!sessionId) {
    throw new SessionExpiredError();
  }

  return sessionId;
}

export async function login(
  username: string,
  password: string
): Promise<AuthenticationResponse> {
  const result = await apiRequest('/authentication', {
    method: 'POST',
    body: { username, password },
    fallbackError: 'Unable to authenticate.',
  });

  if (!result?.success) {
    throw new Error(result?.message || 'Unable to authenticate.');
  }

  const authResponse = result as unknown as AuthenticationResponse;
  const authData = authResponse.data;

  if (!authData?.session_id || !authData?.userId) {
    throw new Error('Invalid authentication response.');
  }

  if (!authData.isTwoFactorAuthenticationRequired) {
    await saveAuthData(authData);
  }

  return authResponse;
}

// Stores a value, or removes the old one if the new value is missing.
function setOrDelete(key: string, value: unknown): Promise<void> {
  return value === undefined || value === null
    ? SecureStore.deleteItemAsync(key)
    : SecureStore.setItemAsync(key, String(value));
}

export async function saveAuthData(data: LoginData): Promise<void> {
  const permissions = Array.isArray(data.permissions) ? data.permissions : [];

  await Promise.all([
    setOrDelete(KEYS.sessionId, data.session_id),
    setOrDelete(KEYS.username, data.username),
    setOrDelete(KEYS.userId, data.userId),
    setOrDelete(KEYS.officeId, data.officeId),
    setOrDelete(KEYS.staffId, data.staffId),
    setOrDelete(KEYS.permissions, JSON.stringify(permissions)),
  ]);
}

function parsePermissions(stored: string | null): string[] {
  try {
    const parsed: unknown = JSON.parse(stored ?? '[]');

    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

export async function getAuthData(): Promise<AuthData> {
  const [sessionId, username, userId, officeId, staffId, permissions] =
    await Promise.all([
      SecureStore.getItemAsync(KEYS.sessionId),
      SecureStore.getItemAsync(KEYS.username),
      SecureStore.getItemAsync(KEYS.userId),
      SecureStore.getItemAsync(KEYS.officeId),
      SecureStore.getItemAsync(KEYS.staffId),
      SecureStore.getItemAsync(KEYS.permissions),
    ]);

  return {
    sessionId,
    username,
    userId,
    officeId,
    staffId,
    permissions: parsePermissions(permissions),
  };
}

export async function getPermissions(): Promise<string[]> {
  const authData = await getAuthData();
  return authData.permissions ?? [];
}

export async function hasPermission(permission: string): Promise<boolean> {
  const permissions = await getPermissions();

  return (
    permissions.includes('ALL_FUNCTIONS') || permissions.includes(permission)
  );
}

export async function logout(): Promise<void> {
  await Promise.all(
    Object.values(KEYS).map((key) => SecureStore.deleteItemAsync(key))
  );
}

export async function forgetPassword(username: string): Promise<unknown> {
  return apiRequest('/password/forgot-password', {
    method: 'POST',
    body: { username },
    fallbackError: 'Unable to reset password.',
  });
}

export async function getProfile(id: string): Promise<ProfileData> {
  if (!id) {
    throw new Error('User ID is missing.');
  }

  const result = await apiRequest(`/users/${encodeURIComponent(id)}`, {
    sessionId: await requireSessionId(),
    fallbackError: 'Unable to load user profile.',
  });

  if (!result) {
    throw new Error('Unable to load user profile.');
  }

  return (result.data ?? result) as ProfileData;
}

export async function changePassword(
  newPassword: string,
  confirmNewPassword: string
): Promise<void> {
  if (!newPassword) {
    throw new Error('Please enter a new password.');
  }

  if (newPassword !== confirmNewPassword) {
    throw new Error('Your new password and confirmation do not match.');
  }

  const sessionId = await requireSessionId();
  const id = await SecureStore.getItemAsync(KEYS.userId);

  if (!id) {
    throw new Error('User ID not found. Please log in again.');
  }

  await apiRequest(`/users/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: { password: newPassword, repeatPassword: confirmNewPassword },
    sessionId,
    fallbackError: 'Unable to change password.',
  });
}