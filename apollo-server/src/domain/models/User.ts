// Shared domain model - DB-agnostic
import { Book } from './Book';

export interface User {
  id: string;
  fullName: string;
  email: string;
  password: string;
  favoriteBook?: Book | string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword?(candidatePassword: string): Promise<boolean>;
}

export interface UserInput {
  fullName: string;
  email: string;
  password: string;
  favoriteBook?: string;
}

export interface UserUpdateInput {
  fullName?: string;
  email?: string;
  password?: string;
  favoriteBook?: string;
}

