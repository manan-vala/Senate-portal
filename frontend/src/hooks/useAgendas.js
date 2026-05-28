import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const useAgendas = () => {
  const [agendas, setAgendas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(null);

  const fetchAgendas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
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

      const response = await axios.get('/api/agendas', config);
      setAgendas(response.data);
    } catch (err) {
      console.error('Error fetching agendas:', err);
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        'Failed to fetch agendas.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError(null);
    try {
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
        config.headers['x-mock-role'] = 'vp';
        config.headers['x-mock-user-id'] = 'mock_vp_user_id';
        config.headers['x-user-name'] = 'Sourabh Saini';
        config.headers['x-user-email'] = 'sourabh@iitg.ac.in';
      }

      const response = await axios.get('/api/agendas/stats', config);
      setStats(response.data);
    } catch (err) {
      console.error('Error fetching agenda stats:', err);
      setStatsError(
        err.response?.data?.message ||
        err.message ||
        'Failed to fetch stats.'
      );
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const reviewAgenda = async (id, reviewData) => {
    try {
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
        config.headers['x-mock-role'] = 'vp';
        config.headers['x-mock-user-id'] = 'mock_vp_user_id';
        config.headers['x-user-name'] = 'Sourabh Saini';
        config.headers['x-user-email'] = 'sourabh@iitg.ac.in';
      }

      const response = await axios.patch(`/api/agendas/${id}/review`, reviewData, config);
      await fetchAgendas();
      await fetchStats();
      return response.data;
    } catch (err) {
      console.error('Error reviewing agenda:', err);
      throw new Error(err.response?.data?.message || 'Failed to review agenda.');
    }
  };

  useEffect(() => {
    fetchAgendas();
    fetchStats();
  }, [fetchAgendas, fetchStats]);

  return {
    agendas,
    loading,
    error,
    refetch: fetchAgendas,
    stats,
    statsLoading,
    statsError,
    refetchStats: fetchStats,
    reviewAgenda
  };
};

export default useAgendas;
