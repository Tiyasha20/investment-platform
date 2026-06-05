import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { fetchDashboard } from '../api/dashboard.js';

export function useDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    fetchDashboard()
      .then((data) => {
        if (active) setDashboard(data);
      })
      .catch((error) => toast.error(error.response?.data?.message || 'Dashboard failed to load'))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { dashboard, loading };
}
