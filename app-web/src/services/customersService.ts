import { api } from './api';
import type { Customer, CustomerInput } from '../types/entities';

const BASE = '/app-customers/customers';

export const customersService = {
  findAll: () => api.get<Customer[]>(BASE).then((res) => res.data),

  findById: (id: number) => api.get<Customer>(`${BASE}/${id}`).then((res) => res.data),

  create: (input: CustomerInput) => api.post<Customer>(BASE, input).then((res) => res.data),

  update: (id: number, input: CustomerInput) =>
    api.put<Customer>(`${BASE}/${id}`, input).then((res) => res.data),

  remove: (id: number) => api.delete(`${BASE}/${id}`),
};
