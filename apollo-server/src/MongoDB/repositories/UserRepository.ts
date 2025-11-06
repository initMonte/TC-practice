import { UserModel, IUser } from '../models/User';
import { Types } from 'mongoose';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { User, UserInput, UserUpdateInput } from '../../domain/models/User';
import { Book } from '../../domain/models/Book';

/**
 * MongoDB implementation of UserRepository
 * Converts Mongoose documents to domain models
 */
export class UserRepository implements IUserRepository {
  private toDomainModel(mongooseUser: IUser | null, includePassword: boolean = false): User | null {
    if (!mongooseUser) return null;
    const json = mongooseUser.toJSON ? mongooseUser.toJSON() : mongooseUser;
    
    // Get password directly from document if needed (toJSON excludes it)
    const password = includePassword ? (mongooseUser as any).password : '';
    
    // Handle favoriteBook - it might be populated (object) or just an ID (string)
    let favoriteBook: Book | string | undefined;
    if (json.favoriteBook) {
      if (typeof json.favoriteBook === 'object' && json.favoriteBook.id) {
        // Populated book
        favoriteBook = {
          id: json.favoriteBook.id,
          author: json.favoriteBook.author,
          title: json.favoriteBook.title,
          published: json.favoriteBook.published,
          createdAt: json.favoriteBook.createdAt || new Date(),
          updatedAt: json.favoriteBook.updatedAt || new Date(),
        };
      } else {
        // Just an ID
        favoriteBook = json.favoriteBook.toString();
      }
    }

    const user: User = {
      id: json.id,
      fullName: json.fullName,
      email: json.email,
      password,
      favoriteBook,
      createdAt: json.createdAt || new Date(),
      updatedAt: json.updatedAt || new Date(),
    };

    // Preserve comparePassword method if available
    if (mongooseUser.comparePassword) {
      user.comparePassword = mongooseUser.comparePassword.bind(mongooseUser);
    }

    return user;
  }

  async findAll(): Promise<User[]> {
    const users = await UserModel.find().populate('favoriteBook').exec();
    return users.map(user => this.toDomainModel(user)!);
  }

  async findById(id: string): Promise<User | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const user = await UserModel.findById(id).populate('favoriteBook').exec();
    return this.toDomainModel(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await UserModel.findOne({ email: email.toLowerCase() }).populate('favoriteBook').exec();
    if (!user) return null;
    
    // Include password for login operations (needed for comparePassword)
    const domainUser = this.toDomainModel(user, true);
    return domainUser;
  }

  async create(userData: UserInput): Promise<User> {
    const userDataToSave: any = {
      fullName: userData.fullName,
      email: userData.email,
      password: userData.password,
    };

    if (userData.favoriteBook && Types.ObjectId.isValid(userData.favoriteBook)) {
      userDataToSave.favoriteBook = new Types.ObjectId(userData.favoriteBook);
    }

    const user = new UserModel(userDataToSave);
    const savedUser = await user.save();
    return this.toDomainModel(savedUser)!;
  }

  async update(id: string, userData: UserUpdateInput): Promise<User | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }

    const updateData: any = {};
    if (userData.fullName !== undefined) updateData.fullName = userData.fullName;
    if (userData.email !== undefined) updateData.email = userData.email;
    if (userData.password !== undefined) updateData.password = userData.password;
    if (userData.favoriteBook !== undefined) {
      if (userData.favoriteBook && Types.ObjectId.isValid(userData.favoriteBook)) {
        updateData.favoriteBook = new Types.ObjectId(userData.favoriteBook);
      } else {
        updateData.favoriteBook = null;
      }
    }

    const updatedUser = await UserModel.findByIdAndUpdate(id, updateData, { new: true })
      .populate('favoriteBook')
      .exec();
    return this.toDomainModel(updatedUser);
  }

  async delete(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) {
      return false;
    }
    const result = await UserModel.findByIdAndDelete(id).exec();
    return result !== null;
  }
}

