import { gql } from '@apollo/client';

export const LOGIN_MUTATION = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user {
        id
        email
        fullName
      }
    }
  }
`;

export const GET_BOOKS = gql`
  query GetBooks {
    books {
      id
      title
      author
      published
    }
  }
`;

export const CREATE_BOOK_MUTATION = gql`
  mutation CreateBook($book: BookContent!) {
    createBook(book: $book) {
      code
      success
      message
      book {
        id
        title
        author
        published
      }
    }
  }
`;

export const UPDATE_BOOK_MUTATION = gql`
  mutation UpdateBook($id: ID!, $book: BookContent!) {
    updateBook(id: $id, book: $book) {
      code
      success
      message
      book {
        id
        title
        author
        published
      }
    }
  }
`;
