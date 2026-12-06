import axios from 'axios';

export const TOKEN_KEY = 'medicare_token';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Expired / revoked token anywhere in the app → global logout.
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      window.dispatchEvent(new Event('medicare:unauthorized'));
    }
    return Promise.reject(error);
  },
);

/** Human-readable message from an API error. */
export function errorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.code === 'ERR_NETWORK') return 'Cannot reach the server. Is the backend running?';
  return error?.response?.data?.message || error?.message || fallback;
}

/** Field-level errors from a 400 validation response: { fieldName: message }. */
export function fieldErrors(error) {
  const details = error?.response?.data?.details;
  if (!Array.isArray(details)) return {};
  return Object.fromEntries(details.map((d) => [d.field, d.message]));
}

/** Downloads a protected file (PDF / CSV) using the bearer token. */
export async function downloadFile(url, fallbackName) {
  try {
    const res = await api.get(url, { responseType: 'blob' });
    const disposition = res.headers['content-disposition'] || '';
    const name = /filename="?([^"]+)"?/.exec(disposition)?.[1] || fallbackName;
    const href = URL.createObjectURL(res.data);
    const a = Object.assign(document.createElement('a'), { href, download: name });
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(href);
  } catch (error) {
    // Error bodies arrive as Blob when responseType is blob.
    if (error.response?.data instanceof Blob) {
      try {
        const parsed = JSON.parse(await error.response.data.text());
        throw new Error(parsed.message);
      } catch (inner) {
        throw new Error(inner.message || 'Download failed');
      }
    }
    throw new Error(errorMessage(error, 'Download failed'));
  }
}
