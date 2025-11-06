import mongoose from 'mongoose';
import { IDatabaseStrategy } from './IDatabaseStrategy';
import { IBookRepository, IUserRepository } from '../../domain/repositories';
import { BookRepository } from '../../MongoDB/repositories/BookRepository';
import { UserRepository } from '../../MongoDB/repositories/UserRepository';
import { ENV } from '../../consts';

export class MongoDBStrategy implements IDatabaseStrategy {
  private bookRepository: IBookRepository | null = null;
  private userRepository: IUserRepository | null = null;

  getName(): string {
    return 'MongoDB';
  }

  async connect(): Promise<void> {
    try {
      await mongoose.connect(ENV.MONGODB_URI);
      console.log('✅ MongoDB connected successfully');
      
      // Initialize repositories after connection
      this.bookRepository = new BookRepository();
      this.userRepository = new UserRepository();
    } catch (error) {
      console.error('❌ MongoDB connection error:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      await mongoose.disconnect();
      console.log('✅ MongoDB disconnected successfully');
    } catch (error) {
      console.error('❌ MongoDB disconnection error:', error);
      throw error;
    }
  }

  getBookRepository(): IBookRepository {
    if (!this.bookRepository) {
      throw new Error('MongoDB not connected. Call connect() first.');
    }
    return this.bookRepository;
  }

  getUserRepository(): IUserRepository {
    if (!this.userRepository) {
      throw new Error('MongoDB not connected. Call connect() first.');
    }
    return this.userRepository;
  }
}

