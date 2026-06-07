import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const usePublicMeetings = () => {
  const [conducted, setConducted] = useState([]);
  const [scheduled, setScheduled] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMeetings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('/api/senate-meetings/public');
      setConducted(response.data?.conducted || []);
      setScheduled(response.data?.scheduled || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Failed to load senate meetings.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  return { conducted, scheduled, loading, error, refetch: fetchMeetings };
};

export default usePublicMeetings;
