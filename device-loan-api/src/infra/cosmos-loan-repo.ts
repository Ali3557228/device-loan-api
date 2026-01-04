import { Loan } from '../domain/loan';
import { LoanRepo } from '../domain/loan-repo';
import { CosmosClient, Container } from '@azure/cosmos';

export interface CosmosLoanRepoOptions {
  endpoint: string;
  database: string;
  container: string;
  key?: string;
}

export class CosmosLoanRepo implements LoanRepo {
  private container: Container;

  private constructor(container: Container) {
    this.container = container;
  }

  static async create(options: CosmosLoanRepoOptions): Promise<CosmosLoanRepo> {
    const client = new CosmosClient({
      endpoint: options.endpoint,
      key: options.key
    });

    const database = client.database(options.database);
    const container = database.container(options.container);
    return new CosmosLoanRepo(container);
  }

  async create(loan: Loan): Promise<Loan> {
    const { resource } = await this.container.items.create({
      ...loan,
      partitionKey: loan.id
    });
    return resource as unknown as Loan;
  }

  async getById(id: string): Promise<Loan | null> {
    try {
      const { resource } = await this.container.item(id, id).read();
      return resource as unknown as Loan | null;
    } catch (error) {
      if ((error as any).code === 404) {
        return null;
      }
      throw error;
    }
  }

  async listByDevice(deviceId: string): Promise<Loan[]> {
    const query = {
      query: 'SELECT * FROM c WHERE c.deviceId = @deviceId ORDER BY c.loanDate DESC',
      parameters: [{ name: '@deviceId', value: deviceId }]
    };

    const { resources } = await this.container.items.query(query).fetchAll();
    return resources as unknown as Loan[];
  }

  async listByUser(userId: string): Promise<Loan[]> {
    const query = {
      query: 'SELECT * FROM c WHERE c.userId = @userId ORDER BY c.loanDate DESC',
      parameters: [{ name: '@userId', value: userId }]
    };

    const { resources } = await this.container.items.query(query).fetchAll();
    return resources as unknown as Loan[];
  }

  async listActive(): Promise<Loan[]> {
    const query = {
      query: 'SELECT * FROM c WHERE c.status = "active" ORDER BY c.dueDate ASC'
    };

    const { resources } = await this.container.items.query(query).fetchAll();
    return resources as unknown as Loan[];
  }

  async update(loan: Loan): Promise<Loan> {
    const { resource } = await this.container.item(loan.id, loan.id).replace({
      ...loan,
      partitionKey: loan.id
    });
    return resource as unknown as Loan;
  }
}
