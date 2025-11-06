import { User, UserInput, UserUpdateInput } from '../models/User';

export interface IUserRepository {
  findAll(): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  create(userData: UserInput): Promise<User>;
  update(id: string, userData: UserUpdateInput): Promise<User | null>;
  delete(id: string): Promise<boolean>;
}

