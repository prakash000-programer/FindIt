const mockMode = import.meta.env.VITE_USE_MOCK_DATA === 'true';
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
export { mockMode };

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('findit_token');
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    let message = 'The request could not be completed.';
    try { message = (await response.json()).message || message; } catch {}
    throw new Error(message);
  }
  return response.status === 204 ? null : response.json();
}
