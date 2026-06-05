import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { fetchInvestments, fetchPlans } from '../api/investments.js';

export function useInvestments() {
  const [plans, setPlans] = useState([]);
  const [investments, setInvestments] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const [planItems, investmentData] = await Promise.all([fetchPlans(), fetchInvestments(page)]);
      setPlans(planItems);
      setInvestments(investmentData.investments);
      setPagination(investmentData.pagination);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Investments failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { plans, investments, pagination, loading, reload: load };
}
