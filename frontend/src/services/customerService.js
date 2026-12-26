import { apiRequest } from './apiClient';

export const customerService = {
  list() {
    return apiRequest('/customers');
  },
  create(payload) {
    return apiRequest('/customers', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  update(customerId, payload) {
    return apiRequest(`/customers/${customerId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  orders(customerId) {
    return apiRequest(`/customers/${customerId}/orders`);
  },
};
