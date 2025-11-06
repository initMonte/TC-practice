import { IUserRepository } from '../domain/repositories/IUserRepository';
import { NotFoundError, ValidationError, ConflictError, UnauthorizedError } from '../utils/errors';
import { User, UserInput, UserUpdateInput } from '../domain/models/User';

export class UserService {
  constructor(private userRepository: IUserRepository) {}

  async getAllUsers(): Promise<User[]> {
    return this.userRepository.findAll();
  }

  async getUserById(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user;
  }

  async createUser(userData: Partial<UserInput>): Promise<User> {
    if (!userData.email || !userData.password || !userData.fullName) {
      throw new ValidationError('Email, password, and full name are required');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
      throw new ValidationError('Invalid email format');
    }

    if (userData.password.length < 6) {
      throw new ValidationError('Password must be at least 6 characters long');
    }

    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    if (userData.favoriteBook) {
      // TODO: Call BookService here to check if the book exists
    }

    return this.userRepository.create(userData as UserInput);
  }

  async updateUser(id: string, userData: UserUpdateInput): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (userData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userData.email)) {
        throw new ValidationError('Invalid email format');
      }

      const existingUser = await this.userRepository.findByEmail(userData.email);
      if (existingUser && existingUser.id !== id) {
        throw new ConflictError('Email is already taken');
      }
    }

    if (userData.password && userData.password.length < 6) {
      throw new ValidationError('Password must be at least 6 characters long');
    }

    const updatedUser = await this.userRepository.update(id, userData);
    if (!updatedUser) {
      throw new NotFoundError('User not found');
    }

    return updatedUser;
  }

  async loginUser(email: string, password: string): Promise<User> {
    if (!email || !password) {
      throw new ValidationError('Email and password are required');
    }

    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    return user;
  }

  async deleteUser(id: string): Promise<boolean> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    return this.userRepository.delete(id);
  }
}

