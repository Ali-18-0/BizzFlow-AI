import { apiRequest } from './apiClient';

export const inventoryService = {
  list() {
    return apiRequest('/inventory');
  },
  adjust(payload) {
    return apiRequest('/inventory/adjust', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  transactions() {
    return apiRequest('/inventory/transactions');
  },
};
