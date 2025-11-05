// A schema is a collection of type definitions (hence "typeDefs")
// that together define the "shape" of queries that are executed against
// your data.
export const typeDefs = `#graphql
  type User {
    id: ID!
    fullName: String
    favoriteBook: Book
    email: String
    password: String
  }

  type Book {
    id: ID!
    author: String
    title: String
    published: Int
  }

  interface MutationResponse{
    code: String!
    success: Boolean!
    message: String!
  }

  type UserMutationResponse implements MutationResponse {
    code: String!
    success: Boolean!
    message: String!
    user: User
  }

  type BookMutationResponse implements MutationResponse {
    code: String!
    success: Boolean!
    message: String!
    book: Book
  }

  input UserContent {
    fullName: String
    favoriteBook: ID
    email: String
    password: String
  }

  input BookContent {
    author: String
    title: String
    published: Int
  }


  type FcmTokenMutationResponse implements MutationResponse {
    code: String!
    success: Boolean!
    message: String!
    fcmToken: String!
  }

  type Mutation {
    saveFcmToken(fcmToken: String!): FcmTokenMutationResponse!
    createUser(user: UserContent!): UserMutationResponse
    createBook(book: BookContent!): BookMutationResponse
    updateUser(id: ID!, user: UserContent!): UserMutationResponse
    updateBook(id: ID!, book: BookContent!): BookMutationResponse
    login(email: String!, password: String!): AuthPayload!
    # deleteUser(id: ID!): UserMutationResponse
    # deleteBook(id: ID!): BookMutationResponse
  }
  type AuthPayload {
    token: String!
    user: User!
  }

  # The "Query" type is special: it lists all of the available queries that
  # clients can execute, along with the return type for each. In this
  # case, the "books" query returns an array of zero or more Books (defined above).
  type Query {
    books: [Book]
    users: [User]

  }



`;
