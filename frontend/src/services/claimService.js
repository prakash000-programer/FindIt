import { apiRequest, mockMode } from './api';
import { mockClaims } from '../data/mockData';

const KEY = 'findit_claims';
function claimsStore() {
  const stored = localStorage.getItem(KEY);
  if (!stored) { localStorage.setItem(KEY, JSON.stringify(mockClaims)); return [...mockClaims]; }
  return JSON.parse(stored);
}
function save(claims) { localStorage.setItem(KEY, JSON.stringify(claims)); return claims; }
function wait() { return new Promise(r => setTimeout(r, 300)); }

export const claimService = {
  async getMyClaims() {
    if (!mockMode) return apiRequest('/claims/my');
    await wait();
    const user = JSON.parse(localStorage.getItem('findit_user'));
    return claimsStore().filter(claim => claim.claimantId === user?.id);
  },
  async getClaim(id) {
    if (!mockMode) return apiRequest(`/claims/${id}`);
    await wait();
    return claimsStore().find(claim => claim.id === Number(id));
  },
  async submitClaim(data) {
    if (!mockMode) return apiRequest('/claims', { method: 'POST', body: JSON.stringify(data) });
    await wait();
    const user = JSON.parse(localStorage.getItem('findit_user'));
    const items = JSON.parse(localStorage.getItem('findit_items') || JSON.stringify([]));
    const foundItem = items.find(item => item.id === Number(data.itemId));
    const lostItem = items.find(item => item.id === Number(data.lostItemId));
    if (!lostItem || lostItem.reportType !== 'LOST' || lostItem.status !== 'ACTIVE' || lostItem.reporterId !== user.id) {
      throw new Error('Select one of your active lost reports to raise a claim.');
    }
    if (!foundItem || foundItem.reportType !== 'FOUND' || foundItem.status !== 'ACTIVE') {
      throw new Error('Only active found items can receive claims.');
    }
    if (foundItem.reporterId === user.id) throw new Error('You cannot claim your own found item.');
    const claims = claimsStore();
    if (claims.some(claim => claim.itemId === Number(data.itemId) && claim.status === 'PENDING')) {
      throw new Error('This found item already has a pending claim.');
    }
    const claim = { id: Date.now(), claimantId: user.id, status: 'PENDING', createdAt: new Date().toISOString().slice(0, 10), adminComment: '', ...data };
    save([claim, ...claims]);
    return claim;
  }
};
