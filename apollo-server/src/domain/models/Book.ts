// Shared domain model - DB-agnostic
export interface Book {
  id: string;
  author: string;
  title: string;
  published: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface BookInput {
  author: string;
  title: string;
  published: number;
}

