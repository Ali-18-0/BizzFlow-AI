import { apiRequest } from './apiClient';

export const aiService = {
  getStatus() {
    return apiRequest('/conversations/ai-status');
  },
  listConversations() {
    return apiRequest('/conversations');
  },
  createConversation(payload) {
    return apiRequest('/conversations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  simulateMessage(conversationId, content) {
    return apiRequest(`/conversations/${conversationId}/simulate`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  },
  sendHumanReply(conversationId, content) {
    return apiRequest(`/conversations/${conversationId}/human-reply`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  },
  toggleHandover(conversationId, ai_paused) {
    return apiRequest(`/conversations/${conversationId}/handover`, {
      method: 'PATCH',
      body: JSON.stringify({ ai_paused }),
    });
  },
};
