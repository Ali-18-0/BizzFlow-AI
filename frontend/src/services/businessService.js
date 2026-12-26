import { apiRequest } from './apiClient';

export const businessService = {
  getMe() {
    return apiRequest('/businesses/me');
  },
  completeOnboarding(payload) {
    return apiRequest('/businesses/onboarding', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateMe(payload) {
    return apiRequest('/businesses/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  getAnalytics() {
    return apiRequest('/analytics/overview');
  },
  listMySecurityReports() {
    return apiRequest('/security-reports/mine');
  },
  submitSecurityReport(payload) {
    return apiRequest('/security-reports', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
