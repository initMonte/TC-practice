import { BookModel, IBook } from '../models/Book';
import { Types } from 'mongoose';
import { IBookRepository } from '../../domain/repositories/IBookRepository';
import { Book, BookInput } from '../../domain/models/Book';

/**
 * MongoDB implementation of BookRepository
 * Converts Mongoose documents to domain models
 */
export class BookRepository implements IBookRepository {
  private toDomainModel(mongooseBook: IBook | null): Book | null {
    if (!mongooseBook) return null;
    const json = mongooseBook.toJSON ? mongooseBook.toJSON() : mongooseBook;
    return {
      id: json.id,
      author: json.author,
      title: json.title,
      published: json.published,
      createdAt: json.createdAt || new Date(),
      updatedAt: json.updatedAt || new Date(),
    };
  }

  async findAll(): Promise<Book[]> {
    const books = await BookModel.find().exec();
    return books.map(book => this.toDomainModel(book)!);
  }

  async findById(id: string): Promise<Book | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const book = await BookModel.findById(id).exec();
    return this.toDomainModel(book);
  }

  async create(bookData: BookInput): Promise<Book> {
    const book = new BookModel(bookData);
    const savedBook = await book.save();
    return this.toDomainModel(savedBook)!;
  }

  async update(id: string, bookData: Partial<BookInput>): Promise<Book | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const updatedBook = await BookModel.findByIdAndUpdate(id, bookData, { new: true }).exec();
    return this.toDomainModel(updatedBook);
  }

  async delete(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) {
      return false;
    }
    const result = await BookModel.findByIdAndDelete(id).exec();
    return result !== null;
  }
}

