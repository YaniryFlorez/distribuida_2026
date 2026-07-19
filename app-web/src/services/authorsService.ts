import { api } from './api';
import type { Author, AuthorInput } from '../types/entities';

const BASE = '/app-authors/authors';

export const authorsService = {
  findAll: () => api.get<Author[]>(BASE).then((res) => res.data),

  findById: (id: number) => api.get<Author>(`${BASE}/${id}`).then((res) => res.data),

  create: (input: AuthorInput) => api.post<Author>(BASE, input).then((res) => res.data),

  update: (id: number, input: AuthorInput) =>
    api.put<Author>(`${BASE}/${id}`, input).then((res) => res.data),

  remove: (id: number) => api.delete(`${BASE}/${id}`),
};
