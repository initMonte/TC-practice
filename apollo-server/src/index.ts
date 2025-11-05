import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { faker } from '@faker-js/faker';
import { typeDefs } from '../graphql/typdefs.graphql.js';
import {
  Book,
  BookContent,
  Resolvers,
  User,
  UserContent,
} from './generated/types.js';
import { signToken, verifyToken } from './helper/auth.js';

export interface MyContext {}

const books: Book[] = Array.from({ length: 10 }, () => ({
  id: faker.string.uuid(),
  author: faker.book.author(),
  title: faker.book.title(),
  published: 2010,
}));

const users: User[] = [
  {
    id: faker.string.uuid(),
    fullName: 'Julian',
    email: 'julian@appa.com',
    password: '1234',
    favoriteBook: books[0],
  },
];

const fcmTokens: string[] = [];

// const users: User[] = Array.from({ length: 10 }, () => ({
//   id: faker.string.uuid(),
//   fullName: faker.person.fullName(),
//   favoriteBook: books[Math.floor(Math.random() * books.length)],
//   email: faker.internet.email(),
//   password: faker.internet.password(),
// }));

// Resolvers define how to fetch the types defined in your schema.
// This resolver retrieves books from the "books" array above.
const resolvers = {
  Query: {
    books: () => books,
    users: () => users,
  },
  Mutation: {
    createBook: (_, { book }: { book: BookContent }) => {
      const newBook = { ...book, id: faker.string.uuid() };
      books.push(newBook);
      return {
        code: '200',
        success: true,
        message: 'Book created successfully',
        book: newBook,
      };
    },
    createUser: (_, { user }: { user: UserContent }) => {
      const favBook: Book | null = user.favoriteBook
        ? books.find(book => book.id === user.favoriteBook)
        : null;
      const newUser = {
        ...user,
        id: faker.string.uuid(),
        favoriteBook: favBook || null,
      };
      users.push(newUser);
      return {
        code: '200',
        success: true,
        message: 'User created successfully',
        user: newUser,
      };
    },
    updateBook: (_, { id, book }: { id: string; book: BookContent }) => {
      const bookIndex = books.findIndex(b => b.id === id);
      if (bookIndex === -1) {
        return {
          code: '404',
          success: false,
          message: 'Book not found',
          book: null,
        };
      }
      books[bookIndex] = { ...books[bookIndex], ...book };
      return {
        code: '200',
        success: true,
        message: 'Book updated successfully',
        book: books[bookIndex],
      };
    },
    updateUser: (_, { id, user }: { id: string; user: UserContent }) => {
      const userIndex = users.findIndex(u => u.id === id);
      let favBook: Book | null = null;
      if (userIndex === -1) {
        return {
          code: '404',
          success: false,
          message: 'User not found',
          user: null,
        };
      }
      if (user.favoriteBook) {
        favBook = books.find(book => book.id === user.favoriteBook);
      }
      let updatedUser = {
        ...users[userIndex],
        ...user,
        favoriteBook: favBook,
      };
      users[userIndex] = updatedUser;
      return {
        code: '200',
        success: true,
        message: 'User updated successfully',
        user: updatedUser,
      };
    },
    login: (
      _: any,
      { email, password }: { email: string; password: string },
    ) => {
      const user = users.find(
        u => u.email === email && u.password === password,
      );

      if (!user) {
        throw new Error('Invalid credentials');
      }

      const token = signToken({
        fullName: user.fullName,
        email: user.email,
      });

      return {
        token,
        user,
      };
    },
    saveFcmToken: (
      _: any,
      { fcmToken }: { fcmToken: string },
      context: any,
    ) => {
      const userId = context.user?.id;
      if (!userId) {
        return {
          code: '401',
          success: false,
          message: 'Usuario no autenticado',
          fcmToken: '',
        };
      }

      fcmTokens[userId] = fcmToken;

      return {
        code: '200',
        success: true,
        message: 'Token FCM guardado exitosamente',
        fcmToken,
      };
    },
  },
};

// The ApolloServer constructor requires two parameters: your schema
// definition and your set of resolvers.
const server = new ApolloServer({
  typeDefs,
  resolvers,
});

// Passing an ApolloServer instance to the `startStandaloneServer` function:
//  1. creates an Express app
//  2. installs your ApolloServer instance as middleware
//  3. prepares your app to handle incoming requests

const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 },
  context: async ({ req }) => {
    const token = req.headers.authorization || '';
    const user = verifyToken(token.replace('Bearer ', ''));
    console.log('Decoded user from token:', user);
    return { user };
  },
});

console.log(`🚀  Server ready at: ${url}`);
