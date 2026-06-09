import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { getAuthHeaders } from '../utils/auth';

const useMinutes = () => {
  const [minutes, setMinutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [replacingId, setReplacingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchMinutes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('api/minutes', {
        headers: getAuthHeaders(),
      });
      // setMinutes(response.data);
      setMinutes(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Error fetching minutes:', err);
      setError(
        err.response?.data?.message ||
          err.message ||
          'Failed to fetch meeting minutes.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const uploadMinutesFile = async (senateId, file) => {
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await axios.post(`api/minutes/upload/${senateId}`, formData, {
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'multipart/form-data',
        },
      });
      await fetchMinutes();
      return response.data;
    } catch (err) {
      console.error('Error uploading minutes:', err);
      const message =
        err.response?.data?.message ||
        err.message ||
        'Failed to upload meeting minutes.';
      setError(message);
      throw new Error(message);
    } finally {
      setUploading(false);
    }
  };

  const replaceMinutesFile = async (minutesId, file) => {
    setReplacingId(minutesId);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await axios.put(`api/minutes/file/${minutesId}`, formData, {
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'multipart/form-data',
        },
      });
      await fetchMinutes();
      return response.data;
    } catch (err) {
      console.error('Error replacing minutes:', err);
      const message =
        err.response?.data?.message ||
        err.message ||
        'Failed to replace meeting minutes.';
      setError(message);
      throw new Error(message);
    } finally {
      setReplacingId(null);
    }
  };

  const deleteMinutesFile = async (minutesId) => {
    setDeletingId(minutesId);
    setError(null);
    try {
      const response = await axios.delete(`api/minutes/file/${minutesId}`, {
        headers: getAuthHeaders(),
      });
      await fetchMinutes();
      return response.data;
    } catch (err) {
      console.error('Error deleting minutes:', err);
      const message =
        err.response?.data?.message ||
        err.message ||
        'Failed to delete meeting minutes.';
      setError(message);
      throw new Error(message);
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    fetchMinutes();
  }, [fetchMinutes]);

  const publishedWithFiles = minutes.filter(
    (m) => m.isPublished && (m.pdfUrl || m.docUrl)
  );

  return {
    minutes,
    publishedWithFiles,
    loading,
    error,
    uploading,
    replacingId,
    deletingId,
    refetch: fetchMinutes,
    uploadMinutesFile,
    replaceMinutesFile,
    deleteMinutesFile,
  };
};

export default useMinutes;
