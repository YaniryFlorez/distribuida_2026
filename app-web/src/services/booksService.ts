import { api } from './api';
import type { Book, BookInput } from '../types/entities';

const BASE = '/app-books/books';

export const booksService = {
  findAll: () => api.get<Book[]>(BASE).then((res) => res.data),

  findByIsbn: (isbn: string) => api.get<Book>(`${BASE}/${isbn}`).then((res) => res.data),

  create: (input: BookInput) => api.post<Book>(BASE, input).then((res) => res.data),

  update: (isbn: string, input: BookInput) =>
    api.put<Book>(`${BASE}/${isbn}`, input).then((res) => res.data),

  remove: (isbn: string) => api.delete(`${BASE}/${isbn}`),
};
