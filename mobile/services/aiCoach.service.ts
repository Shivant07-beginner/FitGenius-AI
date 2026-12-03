
import api from './api';

export interface SendAIMessagePayload {
  message: string;
  conversationId?: string;
}

export interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface AIChatResponse {
  conversationId: string;
  title: string;
  reply: string;
  messages: AIMessage[];
}

export interface AIConversation {
  id: string;
  title: string;
  messages?: AIMessage[];
  createdAt?: string;
  updatedAt?: string;
}

export const aiCoachService = {
  async sendMessage(payload: SendAIMessagePayload) {
    const response = await api.post('/ai-coach/chat', payload);
    return response.data;
  },

  async getConversations(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }) {
    const response = await api.get('/ai-coach/conversations', {
      params,
    });
    return response.data;
  },

  async getConversation(conversationId: string) {
    const response = await api.get(
      `/ai-coach/conversations/${conversationId}`
    );
    return response.data;
  },

  async deleteConversation(conversationId: string) {
    const response = await api.delete(
      `/ai-coach/conversations/${conversationId}`
    );
    return response.data;
  },

  async clearConversation(conversationId: string) {
    const response = await api.delete(
      `/ai-coach/conversations/${conversationId}/messages`
    );
    return response.data;
  },

  async updateConversationTitle(
    conversationId: string,
    title: string
  ) {
    const response = await api.patch(
      `/ai-coach/conversations/${conversationId}/title`,
      { title }
    );
    return response.data;
  },
};

export default aiCoachService;
