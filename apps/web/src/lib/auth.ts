import { api } from './api';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  phone?: string;
  avatarUrl?: string;
  createdAt?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role?: string;
}

export async function loginApi(data: LoginRequest) {
  const response = await api.post('/auth/login', data);
  return response.data.data as { user: User } & AuthTokens;
}

export async function registerApi(data: RegisterRequest) {
  const response = await api.post('/auth/register', data);
  return response.data.data as { user: User } & AuthTokens;
}

export async function getProfileApi() {
  const response = await api.get('/auth/me');
  return response.data.data as User;
}

export async function logoutApi(refreshToken: string) {
  await api.post('/auth/logout', { refreshToken });
}

export function storeTokens(tokens: AuthTokens) {
  localStorage.setItem('accessToken', tokens.accessToken);
  localStorage.setItem('refreshToken', tokens.refreshToken);
}

export function clearTokens() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
}

export function getStoredTokens(): AuthTokens | null {
  const accessToken = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');
  if (!accessToken || !refreshToken) return null;
  return { accessToken, refreshToken };
}
