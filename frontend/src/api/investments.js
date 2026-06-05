import api from './client.js';

export async function fetchPlans() {
  const { data } = await api.get('/investments/plans');
  return data.plans;
}

export async function fetchInvestments(page = 1) {
  const { data } = await api.get('/investments', { params: { page, limit: 10 } });
  return data;
}

export async function createInvestment(payload) {
  const { data } = await api.post('/investments', payload);
  return data;
}
