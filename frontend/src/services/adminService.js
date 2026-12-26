import { apiRequest } from './apiClient';

export const adminService = {
  getStats() {
    return apiRequest('/admin/stats');
  },
  listBusinesses() {
    return apiRequest('/admin/businesses');
  },
  toggleBusinessActive(businessId) {
    return apiRequest(`/admin/businesses/${businessId}/toggle-active`, {
      method: 'PATCH',
    });
  },
  getAiConfig() {
    return apiRequest('/admin/ai-config');
  },
  updateAiConfig(payload) {
    return apiRequest('/admin/ai-config', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  listWhatsAppMappings() {
    return apiRequest('/admin/whatsapp/mappings');
  },
  updateGlobalWhatsAppMode(payload) {
    return apiRequest('/admin/whatsapp/global-mode', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  updateWhatsAppMapping(businessId, payload) {
    return apiRequest(`/admin/whatsapp/mappings/${businessId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  decideVerification(businessId, payload) {
    return apiRequest(`/admin/verifications/${businessId}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  listSecurityReports() {
    return apiRequest('/security-reports/admin/all');
  },
  updateSecurityReport(reportId, payload) {
    return apiRequest(`/security-reports/admin/${reportId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  listAuditLogs() {
    return apiRequest('/admin/audit-logs');
  },
};
