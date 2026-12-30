import { apiRequest, mockMode } from './api';
import { mockClaims, mockItems } from '../data/mockData';

const KEY = 'findit_items';
function itemsStore() {
  const stored = localStorage.getItem(KEY);
  if (!stored) { localStorage.setItem(KEY, JSON.stringify(mockItems)); return [...mockItems]; }
  const items = JSON.parse(stored);
  const claims = JSON.parse(localStorage.getItem('findit_claims') || JSON.stringify(mockClaims));
  const restored = items.map(item =>
    item.status === 'CLAIMED' && claims.some(claim => claim.itemId === item.id && claim.status === 'PENDING')
      ? { ...item, status: 'ACTIVE' }
      : item
  );
  if (restored.some((item, index) => item.status !== items[index].status)) {
    localStorage.setItem(KEY, JSON.stringify(restored));
  }
  return restored;
}
function save(items) { localStorage.setItem(KEY, JSON.stringify(items)); return items; }
function wait() { return new Promise(r => setTimeout(r, 300)); }

export const itemService = {
  async getItems(params = {}) {
    if (!mockMode) { const qs = new URLSearchParams(params).toString(); return apiRequest(`/items${qs ? `?${qs}` : ''}`); }
    await wait();
    return itemsStore();
  },
  async getMyItems() {
    if (!mockMode) return apiRequest('/items?mine=true');
    await wait();
    const user = JSON.parse(localStorage.getItem('findit_user'));
    return itemsStore().filter(item => item.reporterId === user?.id);
  },
  async getItem(id) {
    if (!mockMode) return apiRequest(`/items/${id}`);
    await wait();
    return itemsStore().find(item => item.id === Number(id));
  },
  async createItem(data) {
    if (!mockMode) {
      const { title, description, category, location, reportType, eventDate, image } = data;
      return apiRequest('/items', { method: 'POST', body: JSON.stringify({ title, description, category, location, reportType, eventDate, image }) });
    }
    await wait();
    const items = itemsStore();
    const item = { ...data, id: Date.now(), status: 'ACTIVE', createdAt: new Date().toISOString().slice(0, 10), image: data.image || null };
    save([item, ...items]);
    return item;
  },
  async updateItem(id, data) {
    if (!mockMode) return apiRequest(`/items/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    await wait();
    const items = itemsStore().map(item => item.id === Number(id) ? { ...item, ...data } : item);
    save(items);
    return items.find(item => item.id === Number(id));
  },
  async deleteItem(id) {
    if (!mockMode) return apiRequest(`/items/${id}`, { method: 'DELETE' });
    await wait();
    const user = JSON.parse(localStorage.getItem('findit_user'));
    if (user?.role === 'ADMIN') {
      save(itemsStore().map(item => item.id === Number(id) ? { ...item, status: 'REMOVED' } : item));
    } else {
      save(itemsStore().filter(item => item.id !== Number(id)));
    }
  }
};
