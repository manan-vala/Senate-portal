import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { getAuthHeaders } from '../utils/auth';

const useUpcomingMeeting = () => {
  const [upcomingMeeting, setUpcomingMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUpcoming = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const config = { headers: getAuthHeaders() };

      // 1. First attempt to fetch the upcoming meetings (public/open status meetings)
      const res = await axios.get('/api/senate-meetings/upcoming', config);
      if (res.data && res.data.length > 0) {
        setUpcomingMeeting(res.data[0]);
      } else {
        // 2. If no "open" upcoming meetings exist, fetch all visible meetings to show the most recent one as fallback
        const fallbackRes = await axios.get('/api/senate-meetings', config);
        if (fallbackRes.data && fallbackRes.data.length > 0) {
          setUpcomingMeeting(fallbackRes.data[0]);
        } else {
          setUpcomingMeeting(null);
        }
      }
    } catch (err) {
      console.error('Error fetching upcoming meeting:', err);
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        'Failed to fetch meeting details.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUpcoming();
  }, [fetchUpcoming]);

  return { upcomingMeeting, loading, error, refetch: fetchUpcoming };
};

export default useUpcomingMeeting;
