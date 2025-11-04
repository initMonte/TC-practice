export interface LoginResponse {
  login: {
    token: string;
    user: {
      id: string;
      email: string;
      fullName?: string;
    };
  };
}

export interface LoginVariables {
  email: string;
  password: string;
}

// Book types
export interface Book {
  id: string;
  title?: string;
  author?: string;
  published?: number;
}

export interface BookContent {
  title?: string;
  author?: string;
  published?: number;
}

export interface BookMutationResponse {
  code: string;
  success: boolean;
  message: string;
  book?: Book;
}

export interface CreateBookResponse {
  createBook: BookMutationResponse;
}

export interface CreateBookVariables {
  book: BookContent;
}

export interface UpdateBookResponse {
  updateBook: BookMutationResponse;
}

export interface UpdateBookVariables {
  id: string;
  book: BookContent;
}

export interface GetBooksResponse {
  books: Book[];
}
