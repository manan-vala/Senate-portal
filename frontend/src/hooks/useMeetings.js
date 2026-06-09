import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { getAuthHeaders } from '../utils/auth';

const useMeetings = () => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getRequestConfig = () => ({ headers: getAuthHeaders() });

  // Fetch all meetings
  const fetchMeetings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const config = getRequestConfig();
      const response = await axios.get('api/senate-meetings', config);
      // setMeetings(response.data);
      setMeetings(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Error fetching meetings:', err);
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        'Failed to fetch meetings.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Create a new meeting
  const createMeeting = async (meetingData) => {
    try {
      const config = getRequestConfig();
      const response = await axios.post('api/senate-meetings', meetingData, config);
      await fetchMeetings();
      return response.data;
    } catch (err) {
      console.error('Error creating meeting:', err);
      throw new Error(err.response?.data?.message || 'Failed to create meeting.');
    }
  };

  // Update a draft/open meeting
  const updateMeeting = async (id, updatedData) => {
    try {
      const config = getRequestConfig();
      const response = await axios.patch(`api/senate-meetings/${id}`, updatedData, config);
      await fetchMeetings();
      return response.data;
    } catch (err) {
      console.error('Error updating meeting:', err);
      throw new Error(err.response?.data?.message || 'Failed to update meeting.');
    }
  };

  // Delete a draft meeting
  const deleteMeeting = async (id) => {
    try {
      const config = getRequestConfig();
      const response = await axios.delete(`api/senate-meetings/${id}`, config);
      await fetchMeetings();
      return response.data;
    } catch (err) {
      console.error('Error deleting meeting:', err);
      throw new Error(err.response?.data?.message || 'Failed to delete meeting.');
    }
  };

  // Status transitions
  const openSubmissions = async (id) => {
    try {
      const config = getRequestConfig();
      const response = await axios.patch(`api/senate-meetings/${id}/open`, {}, config);
      await fetchMeetings();
      return response.data;
    } catch (err) {
      console.error('Error opening submissions:', err);
      throw new Error(err.response?.data?.message || 'Failed to open submissions.');
    }
  };

  const notifyMeetingMembers = async (id, text = '') => {
    try {
      const config = getRequestConfig();
      // const response = await axios.post(
      //   `/api/senate-meetings/${id}/notify-members`,
      //   text ? { text } : {},
      //   config,
      // );
      const response = await axios.post(
        `api/senate-meetings/${id}/notify-members`,
        text ? { text } : {},
        config,
      );
      await fetchMeetings();
      return response.data;
    } catch (err) {
      console.error('Error notifying meeting members:', err);
      throw new Error(err.response?.data?.message || 'Failed to send notifications.');
    }
  };

  const closeSubmissions = async (id) => {
    try {
      const config = getRequestConfig();
      const response = await axios.patch(`api/senate-meetings/${id}/close`, {}, config);
      await fetchMeetings();
      return response.data;
    } catch (err) {
      console.error('Error closing submissions:', err);
      throw new Error(err.response?.data?.message || 'Failed to close submissions.');
    }
  };

  const scheduleMeeting = async (id) => {
    try {
      const config = getRequestConfig();
      const response = await axios.patch(`api/senate-meetings/${id}/schedule`, {}, config);
      await fetchMeetings();
      return response.data;
    } catch (err) {
      console.error('Error scheduling meeting:', err);
      throw new Error(err.response?.data?.message || 'Failed to schedule meeting.');
    }
  };

  // Announcements management
  const addAnnouncement = async (id, text) => {
    try {
      const config = getRequestConfig();
      const response = await axios.post(`api/senate-meetings/${id}/announcements`, { text }, config);
      await fetchMeetings();
      return response.data;
    } catch (err) {
      console.error('Error adding announcement:', err);
      throw new Error(err.response?.data?.message || 'Failed to add announcement.');
    }
  };

  const removeAnnouncement = async (id, index) => {
    try {
      const config = getRequestConfig();
      const response = await axios.delete(`api/senate-meetings/${id}/announcements/${index}`, config);
      await fetchMeetings();
      return response.data;
    } catch (err) {
      console.error('Error removing announcement:', err);
      throw new Error(err.response?.data?.message || 'Failed to remove announcement.');
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  return {
    meetings,
    loading,
    error,
    refetch: fetchMeetings,
    createMeeting,
    updateMeeting,
    deleteMeeting,
    openSubmissions,
    notifyMeetingMembers,
    closeSubmissions,
    scheduleMeeting,
    addAnnouncement,
    removeAnnouncement,
  };
};

export default useMeetings;
