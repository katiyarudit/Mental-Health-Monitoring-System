import { apiClient } from './api';

export interface UserNotificationItem {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string | null;
}

export interface CitizenAuthUser {
  id: string;
  email: string | null;
  phone?: string | null;
  name: string;
  language: string;
  consent_given: boolean;
  consent_date: string | null;
  email_verified?: boolean;
  onboarding_completed?: boolean;
  profile?: CitizenProfile | null;
}

export interface CitizenProfile {
  nickname?: string;
  ageRange?: string;
  gender?: string;
  goals?: string[];
  stressors?: string[];
  sleep?: string;
  phq4?: number[];
  supportPeople?: string[];
  trustedContactName?: string;
  trustedContactPhone?: string;
  hearingDate?: string | null;
  copingPrefs?: string[];
  checkInTime?: string;
  completedAt?: string;
}

export type OtpPurpose = 'verify' | 'login' | 'reset';

/** Returned when the server needs an email code before issuing a session. */
export interface VerificationPending {
  verification_required: true;
  email: string;
  detail?: string;
  dev_code?: string;
  dev_reason?: string;
  resend_in?: number;
}

export function isVerificationPending(x: unknown): x is VerificationPending {
  return !!x && typeof x === 'object' && (x as VerificationPending).verification_required === true;
}

function citizenAuthHeader() {
  if (typeof window === 'undefined') return {};
  const token = window.localStorage.getItem('mindsafe_citizen_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function saveCitizenSession(res: CitizenAuthResponse) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem('mindsafe_citizen_user', JSON.stringify(res.user));
  window.localStorage.setItem('mindsafe_citizen_token', res.access_token);
  if (res.user.language) window.localStorage.setItem('mindsafe_language', res.user.language);
}

export interface CitizenAuthResponse {
  access_token: string;
  token_type: string;
  user: CitizenAuthUser;
}

export const usersService = {
  async loginWithEmail(email: string, password: string): Promise<CitizenAuthResponse | VerificationPending> {
    const res = await apiClient.post('/users/auth', {
      email,
      password,
      mode: 'login',
    });
    return res.data;
  },

  async registerWithEmail(name: string, email: string, password: string): Promise<VerificationPending> {
    const res = await apiClient.post('/users/auth', {
      name,
      email,
      password,
      mode: 'register',
    });
    return res.data;
  },

  async signInWithGoogle(credential: string): Promise<CitizenAuthResponse & { is_new: boolean }> {
    const res = await apiClient.post('/users/auth/google', { credential });
    return res.data;
  },

  async requestOtp(email: string, purpose: OtpPurpose): Promise<{ dev_code?: string; dev_reason?: string; resend_in?: number }> {
    const res = await apiClient.post('/users/auth/request-otp', { email, purpose });
    return res.data;
  },

  async verifyOtp(email: string, code: string, purpose: OtpPurpose, newPassword?: string): Promise<CitizenAuthResponse> {
    const res = await apiClient.post('/users/auth/verify-otp', {
      email,
      code,
      purpose,
      new_password: newPassword,
    });
    return res.data;
  },

  async updateProfile(
    userId: string,
    profile: CitizenProfile & { language?: string; complete?: boolean }
  ): Promise<CitizenAuthUser> {
    const res = await apiClient.put(`/users/${userId}/profile`, profile, { headers: citizenAuthHeader() });
    return res.data;
  },

  async getUser(userId: string) {
    const res = await apiClient.get(`/users/${userId}`);
    return res.data;
  },

  async submitConsent(userId: string, consentType: string = 'data_collection_and_assessment') {
    const res = await apiClient.post(`/users/${userId}/consent`, {
      consent_type: consentType,
      user_agent: navigator.userAgent,
    });
    return res.data;
  },

  async getNotifications(userId: string, unreadOnly = false): Promise<UserNotificationItem[]> {
    const res = await apiClient.get(`/users/${userId}/notifications`, {
      params: unreadOnly ? { unread_only: true } : undefined,
    });
    return res.data;
  },

  async markNotificationRead(userId: string, notificationId: string) {
    const res = await apiClient.post(`/users/${userId}/notifications/${notificationId}/read`);
    return res.data;
  },

  async markAllNotificationsRead(userId: string) {
    const res = await apiClient.post(`/users/${userId}/notifications/read-all`);
    return res.data;
  },
};
