
import api from './api';
import { tokenStorage } from '@/storage/tokenStorage';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    accessToken?: string;
    user?: {
      id: string;
      name?: string;
      email: string;
    };
  };
}

export const authService = {
  async login(payload: LoginRequest) {
    const response = await api.post<AuthResponse>(
      '/auth/login',
      payload
    );

    const token = response.data?.data?.accessToken;

    if (!token) {
      throw new Error('Access token missing in login response.');
    }

    await tokenStorage.saveAccessToken(token);

    return response.data;
  },

async register(payload: {
  name: string;
  email: string;
  password: string;
}) {
  const response = await api.post('/auth/register', payload);
  return response.data;
},
  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      await tokenStorage.removeAccessToken();
    }
  },

  async getStoredToken() {
    return tokenStorage.getAccessToken();
  },
};