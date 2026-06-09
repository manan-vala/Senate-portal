import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { getAuthHeaders, getCurrentRole } from '../utils/auth';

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
      const config = {
        headers: getAuthHeaders(),
      };

      const response = await axios.get('api/agendas', config);
      // setAgendas(response.data);
      setAgendas(Array.isArray(response.data) ? response.data : []);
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
      const role = getCurrentRole();
      if (role !== 'vp') {
        setStatsLoading(false);
        return;
      }

      const config = {
        headers: getAuthHeaders(),
      };

      const response = await axios.get('api/agendas/stats', config);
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
      const config = {
        headers: getAuthHeaders(),
      };

      const response = await axios.patch(`api/agendas/${id}/review`, reviewData, config);
      await fetchAgendas();
      await fetchStats();
      return response.data;
    } catch (err) {
      console.error('Error reviewing agenda:', err);
      throw new Error(err.response?.data?.message || 'Failed to review agenda.');
    }
  };

  const deleteAgenda = async (id) => {
    try {
      const config = {
        headers: getAuthHeaders(),
      };
      
      const response = await axios.delete(`api/agendas/${id}`, config);
      await fetchAgendas();
      const role = getCurrentRole();
      if (role === 'vp') {
        await fetchStats();
      }
      return response.data;
    } catch (err) {
      console.error('Error deleting agenda:', err);
      throw new Error(err.response?.data?.message || 'Failed to delete agenda.');
    }
  };

  useEffect(() => {
    fetchAgendas();
    const role = getCurrentRole();
    if (role === 'vp') {
      fetchStats();
    } else {
      setStatsLoading(false);
    }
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
    reviewAgenda,
    deleteAgenda
  };
};

export default useAgendas;
