import { del, get, patch, post } from '../api';
import type { Address, AddressInput } from '../types';

export const listAddresses = () => get<Address[]>('/addresses');
export const createAddress = (input: AddressInput) => post<Address>('/addresses', input);
export const updateAddress = (id: string, input: Partial<AddressInput>) =>
  patch<Address>(`/addresses/${id}`, input);
export const deleteAddress = (id: string) => del<unknown>(`/addresses/${id}`);
