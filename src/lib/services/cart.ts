import { del, get, patch, post } from '../api';
import type { Cart } from '../types';

export const fetchCart = () => get<Cart>('/cart');
export const addCartItem = (productId: string, quantity: number) =>
  post<Cart>('/cart/items', { productId, quantity });
export const updateCartItem = (productId: string, quantity: number) =>
  patch<Cart>(`/cart/items/${productId}`, { quantity });
export const removeCartItem = (productId: string) => del<Cart>(`/cart/items/${productId}`);
export const clearCartRequest = () => del<Cart>('/cart');
