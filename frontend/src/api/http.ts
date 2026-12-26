import { useAuthStore } from '../stores/auth';

const metaEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
const API_BASE = metaEnv?.VITE_API_URL ?? 'http://localhost:3000';

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const auth = useAuthStore();
  const headers = new Headers(init.headers);

  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (auth.token) {
    headers.set('Authorization', `Bearer ${auth.token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });

  if (res.status === 401) {
    auth.logout();
    if (window.location.pathname !== '/login') {
      window.location.assign('/login');
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Request failed (${res.status})`);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}