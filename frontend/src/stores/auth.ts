import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

const metaEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
const API_BASE = metaEnv?.VITE_API_URL ?? 'http://localhost:3000';
const TOKEN_KEY = 'lablend_access_token';
const USER_KEY = 'lablend_user';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem(TOKEN_KEY));
  const user = ref<AuthUser | null>(
    JSON.parse(localStorage.getItem(USER_KEY) || 'null'),
  );

  const isAuthenticated = computed(() => Boolean(token.value));
  const isStaff = computed(
  () =>
    user.value?.role === 'lab_assistant' ||
    user.value?.role === 'admin' ||
    user.value?.role === 'staff',
);

  function setSession(nextToken: string, nextUser: AuthUser) {
    token.value = nextToken;
    user.value = nextUser;
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
  }

  function logout() {
    token.value = null;
    user.value = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  async function login(email: string, password: string) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');
    setSession(data.accessToken, data.user);
    return data.user as AuthUser;
  }

  async function register(name: string, email: string, password: string) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Registration failed');
    setSession(data.accessToken, data.user);
    return data.user as AuthUser;
  }

  return {
    token,
    user,
    isAuthenticated,
    isStaff,
    login,
    register,
    logout,
  };
});