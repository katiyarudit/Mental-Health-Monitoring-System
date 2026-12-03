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

export const usersService = {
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
