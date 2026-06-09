import { useState, useEffect } from 'react';
import axios from 'axios';
import { getAuthHeaders, getAuthToken } from '../utils/auth';

const NOTIFICATION_POLL_MS = 60_000;

const useNotifications = ({ scope = 'inbox' } = {}) => {
  const scopeQuery = scope === 'all' ? '?scope=all' : '';
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getRequestConfig = (silent = false) => ({
    headers: getAuthHeaders(),
    skipGlobalLoader: silent,
  });

  const fetchNotifications = async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const response = await axios.get(
        `api/notifications${scopeQuery}`,
        getRequestConfig(silent),
      );
      setNotifications(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      if (!silent) {
        setError(
          err.response?.data?.message ||
            err.response?.data ||
            err.message ||
            'Failed to fetch notifications.',
        );
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  const fetchUnreadCount = async () => {
    if (!getAuthToken()) {
      setUnreadCount(0);
      return;
    }
    try {
      const response = await axios.get(
        `api/notifications/count${scopeQuery}`,
        getRequestConfig(true),
      );
      setUnreadCount(response.data?.unread ?? 0);
    } catch (err) {
      console.error('Error fetching unread count:', err);
    }
  };

  const pollNotifications = ({ silent = true } = {}) => {
    fetchNotifications({ silent });
    fetchUnreadCount();
  };

  const markAsRead = async (id) => {
    try {
      await axios.patch(`api/notifications/${id}/read`, {}, getRequestConfig());
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error marking notification as read:', err);
      throw new Error(err.response?.data?.message || 'Failed to mark notification as read.');
    }
  };

  const markAllRead = async () => {
    try {
      const unreadIds = notifications.filter((n) => !n.isRead).map((n) => n._id);
      if (unreadIds.length === 0) return;

      await axios.patch('api/notifications/read', { ids: unreadIds }, getRequestConfig());

      setNotifications((prev) =>
        prev.map((n) => (unreadIds.includes(n._id) ? { ...n, isRead: true } : n)),
      );
      setUnreadCount(0);
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      throw new Error(err.response?.data?.message || 'Failed to mark notifications as read.');
    }
  };

  const createCustomNotification = async (notificationData) => {
    try {
      const response = await axios.post('api/notifications', notificationData, getRequestConfig());
      return response.data;
    } catch (err) {
      console.error('Error creating notification:', err);
      throw new Error(err.response?.data?.message || 'Failed to create notification.');
    }
  };

  const announceMeetingNotifications = async (announcementData) => {
    try {
      const response = await axios.post(
        'api/notifications/announce',
        announcementData,
        getRequestConfig(),
      );
      return response.data;
    } catch (err) {
      console.error('Error announcing meeting notifications:', err);
      throw new Error(err.response?.data?.message || 'Failed to announce meeting notifications.');
    }
  };

  const updateNotification = async (id, updatedData) => {
    try {
      const response = await axios.put(`api/notifications/${id}`, updatedData, getRequestConfig());
      await fetchNotifications({ silent: true });
      return response.data;
    } catch (err) {
      console.error('Error updating notification:', err);
      throw new Error(err.response?.data?.message || 'Failed to update notification.');
    }
  };

  const deleteNotification = async (id) => {
    try {
      const response = await axios.delete(`api/notifications/${id}`, getRequestConfig());
      await fetchNotifications({ silent: true });
      await fetchUnreadCount();
      return response.data;
    } catch (err) {
      console.error('Error deleting notification:', err);
      throw new Error(err.response?.data?.message || 'Failed to delete notification.');
    }
  };

  const refetch = () => {
    fetchNotifications();
    fetchUnreadCount();
  };

  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();

    const intervalId = window.setInterval(() => {
      pollNotifications({ silent: true });
    }, NOTIFICATION_POLL_MS);

    const handleRefresh = () => pollNotifications({ silent: true });
    window.addEventListener('notifications:refresh', handleRefresh);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('notifications:refresh', handleRefresh);
    };
  }, [scope]);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    refetch,
    markAsRead,
    markAllRead,
    createCustomNotification,
    announceMeetingNotifications,
    updateNotification,
    deleteNotification,
  };
};

export default useNotifications;
