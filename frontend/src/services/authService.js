import { apiRequest, setAuthToken } from './apiClient';

export const authService = {
  async register(payload) {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthToken(data.access_token);
    return data;
  },

  async login(payload) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthToken(data.access_token);
    return data;
  },

  async adminLogin(payload) {
    const data = await apiRequest('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthToken(data.access_token);
    return data;
  },

  async me() {
    return apiRequest('/auth/me');
  },

  async listStaff() {
    return apiRequest('/auth/staff');
  },

  async addStaff(payload) {
    return apiRequest('/auth/staff', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  logout() {
    setAuthToken(null);
  },
};
