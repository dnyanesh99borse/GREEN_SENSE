/* ═══════════════════════════════════════════
   GreenSense — API Service
   js/api.js
═══════════════════════════════════════════ */

const API_BASE = 'http://localhost:5000/api';

// ── Token Helpers ──
const getToken = () => localStorage.getItem('gs_token');
const setToken = (t) => localStorage.setItem('gs_token', t);
const removeToken = () => localStorage.removeItem('gs_token');

// ── Base Request ──
async function request(method, endpoint, body = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, options);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  } catch (err) {
    throw err;
  }
}

// ── Auth API ──
const AuthAPI = {
  register: (name, email, password) =>
    request('POST', '/auth/register', { name, email, password }),

  login: (email, password) =>
    request('POST', '/auth/login', { email, password }),

  me: () => request('GET', '/auth/me'),

  logout: () => { removeToken(); }
};

// ── Tasks API ──
const TasksAPI = {
  getAll: () => request('GET', '/tasks'),
  roll:   () => request('GET', '/tasks/roll'),
  complete: (taskId) => request('POST', `/tasks/${taskId}/complete`),
  history:  () => request('GET', '/tasks/history')
};

// ── Rewards API ──
const RewardsAPI = {
  getAll:  () => request('GET', '/rewards'),
  redeem:  (voucherId) => request('POST', '/rewards/redeem', { voucherId }),
  history: () => request('GET', '/rewards/history')
};

// ── Users API ──
const UsersAPI = {
  profile: () => request('GET', '/users/profile'),
  update:  (name) => request('PUT', '/users/profile', { name }),
  stats:   () => request('GET', '/users/stats')
};
