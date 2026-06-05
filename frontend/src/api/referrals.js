import api from './client.js';

export async function fetchReferralTree() {
  const { data } = await api.get('/referrals/tree');
  return data.tree;
}

export async function fetchReferralIncome(page = 1) {
  const { data } = await api.get('/referrals/income', { params: { page, limit: 10 } });
  return data;
}
