import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { getAuthHeaders, isAuthenticated } from '../utils/auth';

const useNotifications = ({ scope = 'inbox', pollMs = 45000 } = {}) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const scopeQuery = scope === 'all' ? '?scope=all' : '';

  const getRequestConfig = useCallback(() => ({ headers: getAuthHeaders() }), []);

  // Fetch notifications (inbox = current user; all = VP hub view)
  const fetchNotifications = useCallback(async ({ silent = false } = {}) => {
    setLoading(true);
    setError(null);
    try {
      const config = getRequestConfig();
      const response = await axios.get(`api/notifications${scopeQuery}`, {
        ...config,
        skipGlobalLoader: silent,
      });
      setNotifications(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        'Failed to fetch notifications.'
      );
    } finally {
      setLoading(false);
    }
  }, [getRequestConfig, scopeQuery]);

  // Fetch unread count
  const fetchUnreadCount = useCallback(async () => {
    if (!isAuthenticated()) {
      setUnreadCount(0);
      return;
    }
    try {
      const config = getRequestConfig();
      const response = await axios.get(`api/notifications/count${scopeQuery}`, {
        ...config,
        skipGlobalLoader: true,
      });
      setUnreadCount(response.data?.unread ?? 0);
    } catch (err) {
      console.error('Error fetching unread count:', err);
    }
  }, [getRequestConfig, scopeQuery]);

  // Mark single notification as read
  const markAsRead = async (id) => {
    try {
      const config = getRequestConfig();
      await axios.patch(`api/notifications/${id}/read`, {}, config);
      
      // Update local state
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error marking notification as read:', err);
      throw new Error(err.response?.data?.message || 'Failed to mark notification as read.');
    }
  };

  // Mark all or many notifications as read
  const markAllRead = async () => {
    try {
      const unreadIds = notifications.filter((n) => !n.isRead).map((n) => n._id);
      if (unreadIds.length === 0) return;

      const config = getRequestConfig();
      await axios.patch('api/notifications/read', { ids: unreadIds }, config);

      // Update local state
      setNotifications((prev) =>
        prev.map((n) => (unreadIds.includes(n._id) ? { ...n, isRead: true } : n))
      );
      setUnreadCount(0);
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      throw new Error(err.response?.data?.message || 'Failed to mark notifications as read.');
    }
  };

  // VP Action: Create custom notification (VP only)
  const createCustomNotification = async (notificationData) => {
    try {
      const config = getRequestConfig();
      const response = await axios.post('api/notifications', notificationData, config);
      return response.data;
    } catch (err) {
      console.error('Error creating notification:', err);
      throw new Error(err.response?.data?.message || 'Failed to create notification.');
    }
  };

  // VP Action: Announce meeting-related notifications (submission/deadline/meeting etc.)
  const announceMeetingNotifications = async (announcementData) => {
    try {
      const config = getRequestConfig();
      const response = await axios.post('api/notifications/announce', announcementData, config);
      return response.data;
    } catch (err) {
      console.error('Error announcing meeting notifications:', err);
      throw new Error(err.response?.data?.message || 'Failed to announce meeting notifications.');
    }
  };

  // VP Action: Update an existing notification
  const updateNotification = async (id, updatedData) => {
    try {
      const config = getRequestConfig();
      const response = await axios.put(`api/notifications/${id}`, updatedData, config);
      await fetchNotifications();
      return response.data;
    } catch (err) {
      console.error('Error updating notification:', err);
      throw new Error(err.response?.data?.message || 'Failed to update notification.');
    }
  };

  // VP Action: Delete a notification
  const deleteNotification = async (id) => {
    try {
      const config = getRequestConfig();
      const response = await axios.delete(`api/notifications/${id}`, config);
      await fetchNotifications();
      await fetchUnreadCount();
      return response.data;
    } catch (err) {
      console.error('Error deleting notification:', err);
      throw new Error(err.response?.data?.message || 'Failed to delete notification.');
    }
  };

  // Refetch wrapper
  const refetch = useCallback(() => {
    fetchNotifications();
    fetchUnreadCount();
  }, [fetchNotifications, fetchUnreadCount]);

  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();
  }, [fetchNotifications, fetchUnreadCount]);

  useEffect(() => {
    if (!pollMs || pollMs < 5000) return undefined;
    const interval = setInterval(() => {
      fetchNotifications({ silent: true });
      fetchUnreadCount();
    }, pollMs);
    return () => clearInterval(interval);
  }, [fetchNotifications, fetchUnreadCount, pollMs]);

  useEffect(() => {
    const refresh = () => {
      fetchNotifications({ silent: true });
      fetchUnreadCount();
    };
    window.addEventListener('notifications:refresh', refresh);
    return () => window.removeEventListener('notifications:refresh', refresh);
  }, [fetchNotifications, fetchUnreadCount]);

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
    deleteNotification
  };
};

export default useNotifications;
