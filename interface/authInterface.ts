export interface LoginData {
  isTwoFactorAuthenticationRequired: boolean;
  officeId: number;
  officeName: string;
  permissions: string[];
  session_id: string;
  staffId: number;
  userId: number;
  username: string;
}

export interface AuthenticationResponse {
  data: LoginData;
  message: string;
  success: boolean;
}

export interface AuthenticationErrorResponse {
  message?: string;
  success?: boolean;
  errors?: {
    detail?: string;
    developerMessage?: string;
    defaultUserMessage?: string;
  };
}

export interface AuthData {
  sessionId: string | null;
  username: string | null;
  userId: string | null;
  officeId: string | null;
  staffId: string | null;
  permissions: string[];
}