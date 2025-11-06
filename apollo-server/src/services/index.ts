// Service layer - BFF pattern
// This layer aggregates data from repositories and transforms it for the frontend
// In a microservices architecture, this would aggregate from multiple backend services

import { BookService } from './BookService';
import { UserService } from './UserService';
import { databaseFactory } from '../database';

// Lazy initialization - services are created when first accessed (after DB connection)
let _bookService: BookService | null = null;
let _userService: UserService | null = null;

function getBookService(): BookService {
  if (!_bookService) {
    const { bookRepository } = databaseFactory.getRepositories();
    _bookService = new BookService(bookRepository);
  }
  return _bookService;
}

function getUserService(): UserService {
  if (!_userService) {
    const { userRepository } = databaseFactory.getRepositories();
    _userService = new UserService(userRepository);
  }
  return _userService;
}

// Create Proxy objects that lazily initialize services when methods are called
// This ensures services are only created after database connection
function createLazyService<T extends object>(getter: () => T): T {
  return new Proxy({} as T, {
    get: (_target, prop) => {
      const service = getter();
      const value = (service as any)[prop];
      if (typeof value === 'function') {
        return value.bind(service);
      }
      return value;
    }
  }) as T;
}

// Export services with lazy initialization
// These will be initialized when their methods are first called (after database connection)
export const bookService = createLazyService(getBookService);
export const userService = createLazyService(getUserService);
