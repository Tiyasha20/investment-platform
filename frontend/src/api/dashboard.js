import api from './client.js';

export async function fetchDashboard() {
  const { data } = await api.get('/dashboard');
  return data.dashboard;
}
