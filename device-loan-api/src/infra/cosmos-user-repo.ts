import { User } from '../domain/user';
import { UserRepo } from '../domain/user-repo';
import { CosmosClient, Container } from '@azure/cosmos';

export interface CosmosUserRepoOptions {
  endpoint: string;
  database: string;
  container: string;
  key?: string;
}

export class CosmosUserRepo implements UserRepo {
  private container: Container;

  private constructor(container: Container) {
    this.container = container;
  }

  static async create(options: CosmosUserRepoOptions): Promise<CosmosUserRepo> {
    const client = new CosmosClient({
      endpoint: options.endpoint,
      key: options.key
    });

    const database = client.database(options.database);
    const container = database.container(options.container);
    return new CosmosUserRepo(container);
  }

  async create(user: User): Promise<User> {
    const { resource } = await this.container.items.create({
      ...user,
      partitionKey: user.id
    });
    return resource as unknown as User;
  }

  async getById(id: string): Promise<User | null> {
    try {
      const { resource } = await this.container.item(id, id).read();
      return resource as unknown as User | null;
    } catch (error) {
      if ((error as any).code === 404) {
        return null;
      }
      throw error;
    }
  }

  async getByEmail(email: string): Promise<User | null> {
    const query = {
      query: 'SELECT * FROM c WHERE c.email = @email',
      parameters: [{ name: '@email', value: email }]
    };

    const { resources } = await this.container.items.query(query).fetchAll();
    return resources.length > 0 ? resources[0] as unknown as User : null;
  }

  async list(): Promise<User[]> {
    const { resources } = await this.container.items
      .query('SELECT * FROM c ORDER BY c.name')
      .fetchAll();
    return resources as unknown as User[];
  }

  async update(user: User): Promise<User> {
    const { resource } = await this.container.item(user.id, user.id).replace({
      ...user,
      partitionKey: user.id
    });
    return resource as unknown as User;
  }
}
