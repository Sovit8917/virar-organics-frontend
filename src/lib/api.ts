import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import type { Meta, Paginated } from './types';

export const TOKEN_KEY = 'vo_token';
export const UNAUTHORIZED_EVENT = 'vo:unauthorized';

const browserBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';
const baseURL =
  typeof window === 'undefined' ? (process.env.API_URL || browserBase) : browserBase;

export const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

export class ApiError extends Error {
  status: number;
  details: { field: string; message: string }[];
  constructor(message: string, status = 0, details: { field: string; message: string }[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (token) config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

interface ErrorBody {
  success: false;
  error?: { message?: string; details?: { field: string; message: string }[] };
}

api.interceptors.response.use(
  (res) => res,
  (err: AxiosError<ErrorBody>) => {
    const status = err.response?.status ?? 0;
    const body = err.response?.data;
    if (
      status === 401 &&
      typeof window !== 'undefined' &&
      window.localStorage.getItem(TOKEN_KEY) &&
      !err.config?.url?.startsWith('/auth/login')
    ) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    let message = body?.error?.message;
    if (!message) {
      message = err.code === 'ECONNABORTED' || !err.response
        ? 'Cannot reach the server. Check your connection and try again.'
        : 'Something went wrong. Please try again.';
    }
    return Promise.reject(new ApiError(message, status, body?.error?.details ?? []));
  },
);

interface Envelope<T> {
  success: true;
  data: T;
  meta?: Meta;
}

export async function get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const res = await api.get<Envelope<T>>(url, config);
  return res.data.data;
}

export async function getPage<T>(url: string, params?: object): Promise<Paginated<T>> {
  const res = await api.get<Envelope<T[]>>(url, { params });
  const items = res.data.data;
  return {
    items,
    meta: res.data.meta ?? { page: 1, limit: items.length, total: items.length, totalPages: 1 },
  };
}

export async function post<T>(url: string, body?: unknown): Promise<T> {
  const res = await api.post<Envelope<T>>(url, body);
  return res.data.data;
}

export async function patch<T>(url: string, body?: unknown): Promise<T> {
  const res = await api.patch<Envelope<T>>(url, body);
  return res.data.data;
}

export async function del<T>(url: string): Promise<T> {
  const res = await api.delete<Envelope<T>>(url);
  return res.data.data;
}

export function errorMessage(err: unknown, fallback = 'Something went wrong. Please try again.') {
  return err instanceof Error && err.message ? err.message : fallback;
}

/** Maps backend zod `details` to `{ field: message }` for inline form errors. */
export function fieldErrors(err: unknown): Record<string, string> {
  if (!(err instanceof ApiError)) return {};
  return Object.fromEntries(err.details.map((d) => [d.field, d.message]));
}
