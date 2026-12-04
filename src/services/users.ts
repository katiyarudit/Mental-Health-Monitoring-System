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
}

export interface CitizenAuthResponse {
  access_token: string;
  token_type: string;
  user: CitizenAuthUser;
}

export const usersService = {
  async loginWithEmail(email: string, password: string): Promise<CitizenAuthResponse> {
    const res = await apiClient.post('/users/auth', {
      email,
      password,
      mode: 'login',
    });
    return res.data;
  },

  async registerWithEmail(name: string, email: string, password: string): Promise<CitizenAuthResponse> {
    const res = await apiClient.post('/users/auth', {
      name,
      email,
      password,
      mode: 'register',
    });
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
