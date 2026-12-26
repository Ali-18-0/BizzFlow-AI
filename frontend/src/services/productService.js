import { apiRequest } from './apiClient';

export const productService = {
  list() {
    return apiRequest('/products');
  },
  create(payload) {
    return apiRequest('/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  update(productId, payload) {
    return apiRequest(`/products/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  remove(productId) {
    return apiRequest(`/products/${productId}`, { method: 'DELETE' });
  },
  addVariant(productId, payload) {
    return apiRequest(`/products/${productId}/variants`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
