// Interfaces TypeScript de las 3 entidades del backend (6.3 del enunciado).

export interface Author {
  id: number;
  name: string;
}

export interface AuthorInput {
  name: string;
}

// Autor tal como lo devuelve app-books dentro de un BookDto (id, name)
export interface AuthorRef {
  id: number;
  name: string;
}

export interface Book {
  isbn: string;
  title: string;
  price: number;
  authors: AuthorRef[];
  inventorySold: number | null;
  inventorySupplied: number | null;
}

export interface BookInput {
  isbn: string;
  title: string;
  price: number;
}

export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  createdAt: string | null;
}

export interface CustomerInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
}
