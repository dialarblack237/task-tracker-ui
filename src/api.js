// Thin client for the Task Tracker REST API.
// Field names below follow the API contract described in the project README;
// adjust them here if the back end changes (single place to edit).

export const API_URL = (import.meta.env.VITE_API_URL || 'https://task-tracker-j9q5.onrender.com').replace(/\/$/, '');
const TOKEN_KEY = 'tt.token';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      /* storage unavailable: session only */
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
  },
};

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = tokenStore.get();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0);
  }

  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty or non-JSON body */
  }

  if (!res.ok) {
    const message =
      (data && (data.message || data.detail || data.error)) ||
      (res.status === 401 ? 'Invalid credentials or expired session.' : `Request failed (${res.status}).`);
    throw new ApiError(message, res.status);
  }
  return data;
}

export const extractToken = (data) => data?.token || data?.accessToken || data?.jwt || null;

export async function login(email, password) {
  const data = await request('/api/v1/auth/login', { method: 'POST', body: { email, password }, auth: false });
  const token = extractToken(data);
  if (!token) throw new ApiError('The server did not return a token.', 500);
  return token;
}

export const register = (email, password) =>
  request('/api/v1/auth/register', { method: 'POST', body: { email, password }, auth: false });

export const listTasks = async () => {
  const data = await request('/api/v1/tasks');
  // Accept a plain array or a Spring-style page object ({ content: [...] }).
  return Array.isArray(data) ? data : data?.content || [];
};

export const createTask = (task) => request('/api/v1/tasks', { method: 'POST', body: task });
export const updateTask = (id, task) => request(`/api/v1/tasks/${id}`, { method: 'PUT', body: task });
export const deleteTask = (id) => request(`/api/v1/tasks/${id}`, { method: 'DELETE' });
