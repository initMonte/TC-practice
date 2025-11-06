import { IBookRepository, IUserRepository } from '../../domain/repositories';

export interface IDatabaseStrategy {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  getBookRepository(): IBookRepository;
  getUserRepository(): IUserRepository;
  getName(): string;
}

