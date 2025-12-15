import { apiFetch } from './api';

export const login = (email, password) => {
  const formData = new URLSearchParams();
  formData.set('username', email);
  formData.set('password', password);

  return apiFetch('/auth/login', {
    method: 'POST',
    data: formData,
    skipAuth: true,
  });
};

export const getCurrentUser = (token) => apiFetch('/auth/me', { token });
