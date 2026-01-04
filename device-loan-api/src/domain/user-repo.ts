import { User } from './user';

export interface UserRepo {
  create(user: User): Promise<User>;
  getById(id: string): Promise<User | null>;
  getByEmail(email: string): Promise<User | null>;
  list(): Promise<User[]>;
  update(user: User): Promise<User>;
}
