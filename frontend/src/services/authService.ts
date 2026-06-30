import api from './api';

export const authService = {
  register(data: { name: string; email: string; password: string }) {
    return api.post('/auth/register', data);
  },

  login(data: { email: string; password: string }) {
    return api.post('/auth/login', data);
  },

  refresh(refreshToken: string) {
    return api.post('/auth/refresh', { refreshToken });
  },

  getGoogleLoginUrl() {
    return `${window.location.protocol}//${window.location.hostname}:3002/api/auth/google`;
  },

  getFacebookLoginUrl() {
    return `${window.location.protocol}//${window.location.hostname}:3002/api/auth/facebook`;
  },
};
