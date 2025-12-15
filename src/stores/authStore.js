import { defineStore } from 'pinia';
import { login as loginRequest, getCurrentUser } from '../services/authService';
import { useUiStore } from './uiStore';

const TOKEN_KEY = 'stock_auth_token';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: typeof localStorage !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null,
    user: null,
    loading: false,
    initialized: false,
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.token),
  },
  actions: {
    setToken(token) {
      this.token = token;
      if (typeof localStorage === 'undefined') return;
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_KEY);
      }
    },
    logout() {
      this.setToken(null);
      this.user = null;
    },
    async restoreSession() {
      if (!this.token) {
        this.initialized = true;
        return;
      }
      try {
        await this.fetchMe();
      } catch (error) {
        this.logout();
        console.error('No se pudo restaurar la sesión:', error);
      } finally {
        this.initialized = true;
      }
    },
    async login({ email, password }) {
      this.loading = true;
      try {
        const { access_token: accessToken } = await loginRequest(email, password);
        this.setToken(accessToken);
        await this.fetchMe();
        useUiStore().pushNotification({ type: 'success', message: 'Sesión iniciada correctamente' });
        return this.user;
      } catch (error) {
        this.logout();
        throw error;
      } finally {
        this.loading = false;
      }
    },
    async fetchMe() {
      if (!this.token) {
        this.user = null;
        return null;
      }
      try {
        this.user = await getCurrentUser(this.token);
        return this.user;
      } catch (error) {
        this.logout();
        throw error;
      }
    },
  },
});
