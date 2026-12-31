async function request(url, options = {}) {
  const token = localStorage.getItem('nova_auth_token');
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    },
    ...options
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getSiteStatus: () => request('/api/site/status'),
  getDevAnnouncements: (channel = 'dev') =>
    request(`/api/dev-announcements?channel=${encodeURIComponent(channel)}`),
  postDevAnnouncement: (payload) =>
    request('/api/dev-announcements', { method: 'POST', body: JSON.stringify(payload) }),
  deleteDevAnnouncement: (id) =>
    request(`/api/dev-announcements/${id}`, { method: 'DELETE' }),
  reactDevAnnouncement: (id, emoji) =>
    request(`/api/dev-announcements/${id}/react`, {
      method: 'POST',
      body: JSON.stringify({ emoji })
    }),
  pinDevAnnouncement: (id) =>
    request(`/api/dev-announcements/${id}/pin`, { method: 'POST' }),
  voteDevPoll: (id, optionIndex) =>
    request(`/api/dev-announcements/${id}/vote`, {
      method: 'POST',
      body: JSON.stringify({ optionIndex })
    }),
  submitBugReport: (payload) =>
    request('/api/bug-reports', { method: 'POST', body: JSON.stringify(payload) }),
  getUserProfile: (username) => request(`/api/users/${encodeURIComponent(username)}`),
  getAuthConfig: () => request('/api/auth/config'),
  getMe: () => request('/api/auth/me'),
  demoLogin: (role = 'user', accessKey = '') =>
    request('/api/auth/demo', { method: 'POST', body: JSON.stringify({ role, accessKey }) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  heartbeat: () => request('/api/auth/heartbeat', { method: 'POST' }),

  getCategories: () => request('/api/listings/categories'),
  getListings: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    return request(`/api/listings?${qs.toString()}`);
  },
  getListing: (slug) => request(`/api/listings/${encodeURIComponent(slug)}`),
  getMyListings: () => request('/api/listings/mine'),
  getFavorites: () => request('/api/listings/favorites'),
  createListing: (payload) =>
    request('/api/listings', { method: 'POST', body: JSON.stringify(payload) }),
  updateListing: (id, payload) =>
    request(`/api/listings/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  syncListingInvite: (id) =>
    request(`/api/listings/${id}/sync-invite`, { method: 'POST' }),
  bumpListing: (id) =>
    request(`/api/listings/${id}/bump`, { method: 'POST' }),
  testListingWebhook: (id, webhook_url) =>
    request(`/api/listings/${id}/test-webhook`, {
      method: 'POST',
      body: JSON.stringify({ webhook_url })
    }),
  reportListing: (id, reason) =>
    request(`/api/listings/${id}/report`, { method: 'POST', body: JSON.stringify({ reason }) }),
  deleteListing: (id) => request(`/api/listings/${id}`, { method: 'DELETE' }),
  voteListing: (id) => request(`/api/listings/${id}/vote`, { method: 'POST' }),
  favoriteListing: (id) => request(`/api/listings/${id}/favorite`, { method: 'POST' }),
  submitReview: (id, payload) =>
    request(`/api/listings/${id}/reviews`, { method: 'POST', body: JSON.stringify(payload) }),

  getNotifications: () => request('/api/notifications'),
  markAllNotificationsRead: () => request('/api/notifications/read-all', { method: 'POST' }),
  markNotificationRead: (id) => request(`/api/notifications/${id}/read`, { method: 'POST' }),

  getAdminStats: () => request('/api/admin/stats'),
  getAdminListings: (status = '') =>
    request(`/api/admin/listings${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  approveListing: (id) => request(`/api/admin/listings/${id}/approve`, { method: 'POST' }),
  rejectListing: (id, reason) =>
    request(`/api/admin/listings/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason })
    }),
  toggleFeatureListing: (id) => request(`/api/admin/listings/${id}/feature`, { method: 'POST' }),
  getAdminUsers: () => request('/api/admin/users'),
  moderateUser: (id, payload) =>
    request(`/api/admin/users/${id}/moderate`, { method: 'POST', body: JSON.stringify(payload) }),
  setUserRole: (id, role) =>
    request(`/api/admin/users/${id}/role`, { method: 'POST', body: JSON.stringify({ role }) }),
  toggleVerifyUser: (id) => request(`/api/admin/users/${id}/verify`, { method: 'POST' }),
  toggleVerifyListing: (id) => request(`/api/admin/listings/${id}/verify`, { method: 'POST' }),
  getAdminReports: () => request('/api/admin/reports'),
  resolveReport: (id, action = 'dismiss') =>
    request(`/api/admin/reports/${id}/resolve`, { method: 'POST', body: JSON.stringify({ action }) }),
  updateSiteSettings: (payload) =>
    request('/api/admin/site-settings', { method: 'PUT', body: JSON.stringify(payload) }),
  getAuditLogs: () => request('/api/admin/audit-logs'),
  getActiveMembers: () => request('/api/admin/active-members'),
  getBugReports: () => request('/api/admin/bug-reports'),
  resolveBugReport: (id) => request(`/api/admin/bug-reports/${id}/resolve`, { method: 'POST' }),
  deleteBugReport: (id) => request(`/api/admin/bug-reports/${id}`, { method: 'DELETE' })
};
