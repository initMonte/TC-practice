import { IBookRepository } from '../domain/repositories/IBookRepository';
import { NotFoundError, ValidationError } from '../utils/errors';
import { Book, BookInput } from '../domain/models/Book';

export class BookService {
  constructor(private bookRepository: IBookRepository) {}

  async getAllBooks(): Promise<Book[]> {
    return this.bookRepository.findAll();
  }

  async getBookById(id: string): Promise<Book> {
    const book = await this.bookRepository.findById(id);
    if (!book) {
      throw new NotFoundError('Book not found');
    }
    return book;
  }

  async createBook(bookData: Partial<BookInput>): Promise<Book> {
    if (!bookData.title || !bookData.author) {
      throw new ValidationError('Title and author are required');
    }

    if (bookData.published && (bookData.published < 0 || bookData.published > new Date().getFullYear())) {
      throw new ValidationError('Invalid publication year');
    }

    return this.bookRepository.create(bookData as BookInput);
  }

  async updateBook(id: string, bookData: Partial<BookInput>): Promise<Book> {
    const book = await this.bookRepository.findById(id);
    if (!book) {
      throw new NotFoundError('Book not found');
    }

    if (bookData.published !== undefined && (bookData.published < 0 || bookData.published > new Date().getFullYear())) {
      throw new ValidationError('Invalid publication year');
    }

    const updatedBook = await this.bookRepository.update(id, bookData);
    if (!updatedBook) {
      throw new NotFoundError('Book not found');
    }

    return updatedBook;
  }

  async deleteBook(id: string): Promise<boolean> {
    const book = await this.bookRepository.findById(id);
    if (!book) {
      throw new NotFoundError('Book not found');
    }

    return this.bookRepository.delete(id);
  }
}

