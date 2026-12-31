import { apiRequest, mockMode } from './api';
import { mockUsers } from '../data/mockData';
import { itemService } from './itemService';
import { mockClaims } from '../data/mockData';

export const adminService = {
  async getDashboard() {
    if (!mockMode) return apiRequest('/admin/dashboard');
    const items = await itemService.getItems();
    const claims = JSON.parse(localStorage.getItem('findit_claims') || JSON.stringify(mockClaims));
    return {
      totalUsers: mockUsers.length,
      totalItems: items.length,
      lostItems: items.filter(i => i.reportType === 'LOST').length,
      foundItems: items.filter(i => i.reportType === 'FOUND').length,
      pendingClaims: claims.filter(c => c.status === 'PENDING').length,
      returnedItems: items.filter(i => i.status === 'RETURNED').length
    };
  },
  async getItems() { return itemService.getItems(); },
  async getUsers() { if (!mockMode) return apiRequest('/admin/users'); return mockUsers; },
  async getClaims() {
    if (!mockMode) return apiRequest('/admin/claims');
    await new Promise(r => setTimeout(r, 300));
    const claims = JSON.parse(localStorage.getItem('findit_claims') || JSON.stringify(mockClaims));
    const items = await itemService.getItems();
    return claims.map(claim => {
      const item = items.find(value => value.id === claim.itemId);
      const lostItem = items.find(value => value.id === claim.lostItemId);
      const claimant = mockUsers.find(value => value.id === claim.claimantId);
      const reporter = mockUsers.find(value => value.id === item?.reporterId);
      const lostReporter = mockUsers.find(value => value.id === lostItem?.reporterId);
      return {
        ...claim,
        itemTitle: item?.title || `Item #${claim.itemId}`,
        itemDescription: item?.description || '',
        itemCategory: item?.category || '',
        itemLocation: item?.location || '',
        itemReportType: item?.reportType || '',
        itemStatus: item?.status || '',
        reporterId: item?.reporterId,
        reporterName: reporter?.name || `User #${item?.reporterId}`,
        reporterEmail: reporter?.email || '',
        lostItemTitle: lostItem?.title || '',
        lostItemDescription: lostItem?.description || '',
        lostItemCategory: lostItem?.category || '',
        lostItemLocation: lostItem?.location || '',
        lostItemStatus: lostItem?.status || '',
        lostReporterId: lostItem?.reporterId,
        lostReporterName: lostReporter?.name || '',
        lostReporterEmail: lostReporter?.email || '',
        claimantName: claimant?.name || `User #${claim.claimantId}`,
        claimantEmail: claimant?.email || ''
      };
    });
  },
  async approveClaim(id) {
    if (!mockMode) return apiRequest(`/admin/claims/${id}/approve`, { method: 'PUT' });
    const claims = JSON.parse(localStorage.getItem('findit_claims') || JSON.stringify(mockClaims));
    const claim = claims.find(c => c.id === Number(id));
    const updated = claims.map(c => c.id === Number(id) ? { ...c, status: 'APPROVED', adminComment: 'Ownership approved.' } : c);
    localStorage.setItem('findit_claims', JSON.stringify(updated));
    if (claim) await itemService.updateItem(claim.itemId, { status: 'RETURNED' });
    if (claim?.lostItemId) await itemService.updateItem(claim.lostItemId, { status: 'RETURNED' });
  },
  async rejectClaim(id) {
    if (!mockMode) return apiRequest(`/admin/claims/${id}/reject`, { method: 'PUT' });
    const claims = JSON.parse(localStorage.getItem('findit_claims') || JSON.stringify(mockClaims));
    const claim = claims.find(c => c.id === Number(id));
    localStorage.setItem('findit_claims', JSON.stringify(claims.map(c => c.id === Number(id) ? { ...c, status: 'REJECTED', adminComment: 'Claim could not be verified.' } : c)));
    if (claim) await itemService.updateItem(claim.itemId, { status: 'ACTIVE' });
  },
  async clearPendingClaims() {
    if (!mockMode) return apiRequest('/admin/claims/pending', { method: 'DELETE' });
    const claims = JSON.parse(localStorage.getItem('findit_claims') || JSON.stringify(mockClaims));
    const pending = claims.filter(claim => claim.status === 'PENDING');
    const pendingIds = new Set(pending.map(claim => claim.id));
    const lostItemIds = new Set(pending.map(claim => claim.lostItemId).filter(Boolean));
    const foundItemIds = new Set(pending.map(claim => claim.itemId));
    const items = await itemService.getItems();
    const updatedItems = items.map(item => {
      if (lostItemIds.has(item.id) && item.reportType === 'LOST') return { ...item, status: 'REMOVED' };
      if (foundItemIds.has(item.id) && item.reportType === 'FOUND' && item.status === 'CLAIMED') {
        return { ...item, status: 'ACTIVE' };
      }
      return item;
    });
    localStorage.setItem('findit_claims', JSON.stringify(claims.filter(claim => !pendingIds.has(claim.id))));
    localStorage.setItem('findit_items', JSON.stringify(updatedItems));
    return { clearedClaims: pending.length, removedLostReports: lostItemIds.size };
  }
};
