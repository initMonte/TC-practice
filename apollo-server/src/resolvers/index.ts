import { bookService, userService } from '../services/index';
import { signToken } from '../helper/auth';
import { AppError } from '../utils/errors';
import { Resolvers, Book, User } from '../generated/types';
import { MyContext } from '../index';

export const resolvers: Resolvers<MyContext> = {
  Query: {
    books: async () => {
      try {
        const books = await bookService.getAllBooks();
        return books as Book[];
      } catch (error) {
        console.error('Error fetching books:', error);
        throw error;
      }
    },
    users: async () => {
      try {
        const users = await userService.getAllUsers();
        return users.map(user => {
          // Exclude password from response
          const { password, ...userWithoutPassword } = user;
          return userWithoutPassword as User;
        });
      } catch (error) {
        console.error('Error fetching users:', error);
        throw error;
      }
    },
  },
  Mutation: {
    createBook: async (_, { book }) => {
      try {
        const newBook = await bookService.createBook(book);
        return {
          code: '200',
          success: true,
          message: 'Book created successfully',
          book: newBook as Book,
        };
      } catch (error) {
        if (error instanceof AppError) {
          return {
            code: error.code,
            success: false,
            message: error.message,
            book: null,
          };
        }
        throw error;
      }
    },
    createUser: async (_, { user }) => {
      try {
        const newUser = await userService.createUser(user);
        return {
          code: '200',
          success: true,
          message: 'User created successfully',
          user: (() => {
            const { password, ...userWithoutPassword } = newUser;
            return userWithoutPassword as User;
          })(),
        };
      } catch (error) {
        if (error instanceof AppError) {
          return {
            code: error.code,
            success: false,
            message: error.message,
            user: null,
          };
        }
        throw error;
      }
    },
    updateBook: async (_, { id, book }) => {
      try {
        const updatedBook = await bookService.updateBook(id, book);
        return {
          code: '200',
          success: true,
          message: 'Book updated successfully',
          book: updatedBook as Book,
        };
      } catch (error) {
        if (error instanceof AppError) {
          return {
            code: error.code,
            success: false,
            message: error.message,
            book: null,
          };
        }
        throw error;
      }
    },
    updateUser: async (_, { id, user }) => {
      try {
        const updatedUser = await userService.updateUser(id, user);
        return {
          code: '200',
          success: true,
          message: 'User updated successfully',
          user: (() => {
            const { password, ...userWithoutPassword } = updatedUser;
            return userWithoutPassword as User;
          })(),
        };
      } catch (error) {
        if (error instanceof AppError) {
          return {
            code: error.code,
            success: false,
            message: error.message,
            user: null,
          };
        }
        throw error;
      }
    },
    login: async (_, { email, password }) => {
      try {
        const user = await userService.loginUser(email, password);
        
        const token = signToken({
          id: user.id,
          fullName: user.fullName,
          email: user.email,
        });

        console.log('Token generated for user:', user.email);

        return {
          token,
          user: (() => {
            const { password, ...userWithoutPassword } = user;
            return userWithoutPassword as User;
          })(),
        };
      } catch (error) {
        if (error instanceof AppError) {
          throw error;
        }
        throw new AppError('Login failed', '500', 500);
      }
    },
  },
};

