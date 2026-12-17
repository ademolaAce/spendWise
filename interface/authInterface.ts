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

export interface ProfileData {
  availableRoles: AvailableRole[]
  email: string
  firstname: string
  id: number
  isAccountNonLocked: boolean
  isEnabled: boolean
  isSelfServiceUser: boolean
  lastname: string
  officeId: number
  officeName: string
  passwordNeverExpires: boolean
  selectedRoles: SelectedRole[]
  staff: Staff
  username: string
}

export interface AvailableRole {
  description: string
  disabled: boolean
  id: number
  name: string
}

export interface SelectedRole {
  description: string
  disabled: boolean
  id: number
  name: string
}

export interface Staff {
  displayName: string
  externalId: string
  firstname: string
  id: number
  isActive: boolean
  isLoanOfficer: boolean
  joiningDate: string
  lastname: string
  mobileNo: string
  officeId: number
  officeName: string
}