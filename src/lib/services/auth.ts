import { get, post } from '../api';
import type { AuthResult, AuthUser } from '../types';

export const loginRequest = (email: string, password: string) =>
  post<AuthResult>('/auth/login', { email, password });

export const registerRequest = (input: {
  name: string;
  email: string;
  phone?: string;
  password: string;
}) => post<AuthResult>('/auth/register', input);

export const fetchMe = () => get<AuthUser>('/auth/me');

export const changePasswordRequest = (currentPassword: string, newPassword: string) =>
  post<{ token: string }>('/auth/change-password', { currentPassword, newPassword });
