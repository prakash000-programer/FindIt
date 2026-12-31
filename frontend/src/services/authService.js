import { apiRequest, mockMode } from './api';
import { mockUsers } from '../data/mockData';

function wait(ms = 350) { return new Promise(r => setTimeout(r, ms)); }

export const authService = {
  async login(email, password) {
    if (!mockMode) return apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    await wait();
    const user = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) throw new Error('No account found with this email.');
    if (!password) throw new Error('Password is required.');
    return { user, token: 'mock-token' };
  },
  async register(data) {
    if (!mockMode) return apiRequest('/auth/register', { method: 'POST', body: JSON.stringify({ name: data.name, email: data.email, password: data.password }) });
    await wait();
    const user = { id: Date.now(), name: data.name, email: data.email, role: 'USER', status: 'ACTIVE', createdAt: new Date().toISOString().slice(0, 10) };
    return { user, token: 'mock-token' };
  },
  async me() {
    if (!mockMode) return apiRequest('/auth/me');
    return JSON.parse(localStorage.getItem('findit_user'));
  }
};
