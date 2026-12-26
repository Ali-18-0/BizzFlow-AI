import { apiRequest } from './apiClient';

export const orderService = {
  list(status = 'ALL') {
    const query = status && status !== 'ALL' ? `?status=${encodeURIComponent(status)}` : '';
    return apiRequest(`/orders${query}`);
  },
  create(payload) {
    return apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  transition(orderId, payload) {
    return apiRequest(`/orders/${orderId}/transition`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updatePayment(orderId, payload) {
    return apiRequest(`/orders/${orderId}/payment`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  async downloadInvoicePdf(orderId, orderNumber) {
    const blob = await apiRequest(`/invoices/${orderId}/pdf`, { responseType: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${orderNumber || orderId}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};
