import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Helper to construct request config with auth headers
  const getRequestConfig = useCallback(() => {
    const token =
      localStorage.getItem('authToken') ||
      localStorage.getItem('token') ||
      localStorage.getItem('userToken');

    const config = {
      headers: {},
    };

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      // Local development mock mode! Automatically authenticate as VP
      config.headers['x-mock-role'] = 'vp';
      config.headers['x-mock-user-id'] = '6a166657773e193e97b48592';
      config.headers['x-user-name'] = 'Sourabh Saini';
      config.headers['x-user-email'] = 'sourabh@iitg.ac.in';
    }

    return config;
  }, []);

  // Fetch all notifications for current recipient
  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const config = getRequestConfig();
      const response = await axios.get('/api/notifications', config);
      setNotifications(response.data);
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
  }, [getRequestConfig]);

  // Fetch unread count
  const fetchUnreadCount = useCallback(async () => {
    try {
      const config = getRequestConfig();
      const response = await axios.get('/api/notifications/count', config);
      setUnreadCount(response.data.unread);
    } catch (err) {
      console.error('Error fetching unread count:', err);
    }
  }, [getRequestConfig]);

  // Mark single notification as read
  const markAsRead = async (id) => {
    try {
      const config = getRequestConfig();
      await axios.patch(`/api/notifications/${id}/read`, {}, config);
      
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
      await axios.patch('/api/notifications/read', { ids: unreadIds }, config);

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
      const response = await axios.post('/api/notifications', notificationData, config);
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
      const response = await axios.post('/api/notifications/announce', announcementData, config);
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
      const response = await axios.put(`/api/notifications/${id}`, updatedData, config);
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
      const response = await axios.delete(`/api/notifications/${id}`, config);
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
