export const mockUsers = [
  { id: 1, name: 'Prakash Kumar', email: 'prakash@example.com', role: 'USER', status: 'ACTIVE', createdAt: '2026-11-12' },
  { id: 2, name: 'Ananya Sharma', email: 'ananya@example.com', role: 'USER', status: 'ACTIVE', createdAt: '2026-11-18' },
  { id: 3, name: 'Rohan Mehta', email: 'rohan@example.com', role: 'USER', status: 'ACTIVE', createdAt: '2026-12-02' },
  { id: 99, name: 'FindIt Administrator', email: 'admin@findit.edu', role: 'ADMIN', status: 'ACTIVE', createdAt: '2026-10-01' }
];

export const mockItems = [
  { id: 12, title: 'Black Leather Wallet', description: 'A slim black leather wallet with two card slots and a stitched edge.', category: 'Accessories', location: 'Central Library', reportType: 'FOUND', status: 'ACTIVE', reporterId: 2, createdAt: '2026-12-20', image: null },
  { id: 13, title: 'College Backpack', description: 'Navy backpack with a laptop sleeve and a university emblem.', category: 'Bags', location: 'Canteen Block', reportType: 'FOUND', status: 'ACTIVE', reporterId: 3, createdAt: '2026-12-19', image: null },
  { id: 14, title: 'Silver Water Bottle', description: 'Insulated steel bottle with green stickers near the base.', category: 'Personal Items', location: 'Sports Complex', reportType: 'LOST', status: 'ACTIVE', reporterId: 1, createdAt: '2026-12-18', image: null },
  { id: 15, title: 'Student ID Card', description: 'College ID card in a clear blue holder.', category: 'Documents', location: 'Science Block', reportType: 'FOUND', status: 'ACTIVE', reporterId: 1, createdAt: '2026-12-17', image: null },
  { id: 16, title: 'Wireless Earbuds', description: 'White earbuds in a compact charging case.', category: 'Electronics', location: 'Lecture Hall 4', reportType: 'LOST', status: 'RETURNED', reporterId: 2, createdAt: '2026-12-15', image: null },
  { id: 17, title: 'Calculus Textbook', description: 'Engineering mathematics textbook with handwritten notes.', category: 'Books', location: 'Academic Block A', reportType: 'FOUND', status: 'RETURNED', reporterId: 3, createdAt: '2026-12-10', image: null }
];

export const mockClaims = [
  { id: 1, itemId: 12, lostItemId: 14, claimantId: 1, ownershipDescription: 'The wallet contains my college ID card and a transit pass.', privateDetails: 'There is a small initials engraving inside.', status: 'PENDING', createdAt: '2026-12-21', adminComment: '' },
  { id: 2, itemId: 17, lostItemId: 16, claimantId: 2, ownershipDescription: 'This is my calculus textbook with my name inside.', privateDetails: 'Several formulas are highlighted on page 38.', status: 'APPROVED', createdAt: '2026-12-12', adminComment: 'Ownership verified.' }
];
