import { create } from 'zustand';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, accessToken: string, refreshToken: string, remember?: boolean) => void;
  logout: () => void;
  loadFromStorage: () => void;
}

const KEYS = { token: 'accessToken', refresh: 'refreshToken', user: 'user' };

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,

  setAuth: (user, accessToken, refreshToken, remember = true) => {
    const storage = remember ? localStorage : sessionStorage;
    // Her iki storage'dan da temizle
    [localStorage, sessionStorage].forEach((s) => {
      s.removeItem(KEYS.token);
      s.removeItem(KEYS.refresh);
      s.removeItem(KEYS.user);
    });
    storage.setItem(KEYS.token, accessToken);
    storage.setItem(KEYS.refresh, refreshToken);
    storage.setItem(KEYS.user, JSON.stringify(user));
    set({ user, accessToken, isAuthenticated: true });
  },

  logout: () => {
    [localStorage, sessionStorage].forEach((s) => {
      s.removeItem(KEYS.token);
      s.removeItem(KEYS.refresh);
      s.removeItem(KEYS.user);
    });
    set({ user: null, accessToken: null, isAuthenticated: false });
  },

  loadFromStorage: () => {
    // localStorage önce (beni hatırla), sonra sessionStorage
    const storage =
      localStorage.getItem(KEYS.token) ? localStorage :
      sessionStorage.getItem(KEYS.token) ? sessionStorage : null;

    if (!storage) return;

    const token = storage.getItem(KEYS.token);
    const userStr = storage.getItem(KEYS.user);
    if (token && userStr) {
      try {
        set({ accessToken: token, user: JSON.parse(userStr), isAuthenticated: true });
      } catch {
        storage.removeItem(KEYS.token);
        storage.removeItem(KEYS.user);
      }
    }
  },
}));
