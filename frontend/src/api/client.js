/** All communication with the backend goes through this file. */
const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
const TOKEN_KEY = 'social.token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

let onUnauthorized = () => {};
/** Lets the auth context log the user out when the token stops working. */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

async function request(path, { method = 'GET', body } = {}) {
  const token = tokenStore.get();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  // FormData sets its own Content-Type; plain objects are sent as JSON.
  const isForm = body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${BASE_URL}/api${path}`, {
      method,
      headers,
      body: isForm || !body ? body : JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token) onUnauthorized();
    throw new Error(data.message || 'Request failed.');
  }
  return data;
}

export const api = {
  signup: (details) => request('/auth/signup', { method: 'POST', body: details }),
  login: (details) => request('/auth/login', { method: 'POST', body: details }),
  me: () => request('/auth/me'),

  getFeed: ({ sort, mine, cursor }) => {
    const params = new URLSearchParams({ sort, mine: String(mine) });
    if (cursor) params.set('cursor', cursor);
    return request(`/posts?${params}`);
  },
  createPost: (formData) => request('/posts', { method: 'POST', body: formData }),
  setLike: (postId, liked) =>
    request(`/posts/${postId}/like`, { method: liked ? 'PUT' : 'DELETE' }),
  getComments: (postId) => request(`/posts/${postId}/comments`),
  addComment: (postId, text) =>
    request(`/posts/${postId}/comments`, { method: 'POST', body: { text } }),
  imageUrl: (postId) => `${BASE_URL}/api/posts/${postId}/image`,
};
