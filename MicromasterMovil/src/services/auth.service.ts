import { api } from '@/services/api';
import type { LoginResponse } from '@/types/models';

export const authService = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>('/auth/login', { email, password }),

  me: () => api.get<unknown>('/auth/me'),

  logout: () => api.post<void>('/auth/logout'),
};
