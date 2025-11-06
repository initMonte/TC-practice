import { Book, BookInput } from '../models/Book';

export interface IBookRepository {
  findAll(): Promise<Book[]>;
  findById(id: string): Promise<Book | null>;
  create(bookData: BookInput): Promise<Book>;
  update(id: string, bookData: Partial<BookInput>): Promise<Book | null>;
  delete(id: string): Promise<boolean>;
}

