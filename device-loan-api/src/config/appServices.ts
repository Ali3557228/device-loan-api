import { DeviceRepo } from '../domain/device-repo';
import { LoanRepo } from '../domain/loan-repo';
import { UserRepo } from '../domain/user-repo';
import { CosmosDeviceRepo, CosmosDeviceRepoOptions } from '../infra/cosmos-device-repo';
import { CosmosLoanRepo, CosmosLoanRepoOptions } from '../infra/cosmos-loan-repo';
import { CosmosUserRepo, CosmosUserRepoOptions } from '../infra/cosmos-user-repo';
import { MemoryDeviceRepo } from '../infra/memory-device-repo';

class AppServices {
  private static deviceRepo: DeviceRepo | null = null;
  private static loanRepo: LoanRepo | null = null;
  private static userRepo: UserRepo | null = null;

  static async getDeviceRepo(): Promise<DeviceRepo> {
    if (!this.deviceRepo) {
      const endpoint = process.env.COSMOS_ENDPOINT;
      
      if (endpoint && endpoint !== 'https://dummy.documents.azure.com:443/') {
        // Use Cosmos DB if endpoint is configured
        const options: CosmosDeviceRepoOptions = {
          endpoint: endpoint,
          database: process.env.COSMOS_DATABASE || 'device-loan-db',
          container: process.env.COSMOS_DEVICE_CONTAINER || 'devices',
          key: process.env.COSMOS_KEY || ''
        };

        this.deviceRepo = await CosmosDeviceRepo.create(options);
      } else {
        // Use in-memory repo for testing
        console.log('Using in-memory device repository');
        const memoryRepo = new MemoryDeviceRepo();
        
        // Add some sample data
        await memoryRepo.create({
          id: 'device-1',
          name: 'Laptop Dell XPS 13',
          type: 'laptop',
          serialNumber: 'SN-001',
          manufacturer: 'Dell',
          model: 'XPS 13',
          location: 'Library',
          purchaseDate: new Date('2024-01-15'),
          status: 'available',
          specifications: { ram: '16GB', storage: '512GB' },
          createdAt: new Date(),
          updatedAt: new Date()
        });
        
        await memoryRepo.create({
          id: 'device-2',
          name: 'iPad Pro 12.9"',
          type: 'tablet',
          serialNumber: 'SN-002',
          manufacturer: 'Apple',
          model: 'iPad Pro 12.9"',
          location: 'Computer Lab',
          purchaseDate: new Date('2024-02-20'),
          status: 'available',
          specifications: { storage: '256GB', cellular: true },
          createdAt: new Date(),
          updatedAt: new Date()
        });
        
        await memoryRepo.create({
          id: 'device-3',
          name: 'Microsoft Surface Pro 9',
          type: 'tablet',
          serialNumber: 'SN-003',
          manufacturer: 'Microsoft',
          model: 'Surface Pro 9',
          location: 'Media Center',
          purchaseDate: new Date('2024-03-10'),
          status: 'on_loan',
          specifications: { ram: '16GB', storage: '1TB' },
          createdAt: new Date(),
          updatedAt: new Date()
        });
        
        this.deviceRepo = memoryRepo;
      }
    }
    return this.deviceRepo;
  }

  static async getLoanRepo(): Promise<LoanRepo> {
    if (!this.loanRepo) {
      const endpoint = process.env.COSMOS_ENDPOINT;
      
      if (endpoint && endpoint !== 'https://dummy.documents.azure.com:443/') {
        const options: CosmosLoanRepoOptions = {
          endpoint: endpoint,
          database: process.env.COSMOS_DATABASE || 'device-loan-db',
          container: process.env.COSMOS_LOAN_CONTAINER || 'loans',
          key: process.env.COSMOS_KEY || ''
        };

        this.loanRepo = await CosmosLoanRepo.create(options);
      } else {
        // For now, return a simple mock that throws for loan operations
        const mockRepo: LoanRepo = {
          create: async () => { throw new Error('Loan operations require Cosmos DB configuration'); },
          getById: async () => { throw new Error('Loan operations require Cosmos DB configuration'); },
          listByDevice: async () => { throw new Error('Loan operations require Cosmos DB configuration'); },
          listByUser: async () => { throw new Error('Loan operations require Cosmos DB configuration'); },
          listActive: async () => { throw new Error('Loan operations require Cosmos DB configuration'); },
          update: async () => { throw new Error('Loan operations require Cosmos DB configuration'); }
        };
        this.loanRepo = mockRepo;
      }
    }
    return this.loanRepo;
  }

  static async getUserRepo(): Promise<UserRepo> {
    if (!this.userRepo) {
      const endpoint = process.env.COSMOS_ENDPOINT;
      
      if (endpoint && endpoint !== 'https://dummy.documents.azure.com:443/') {
        const options: CosmosUserRepoOptions = {
          endpoint: endpoint,
          database: process.env.COSMOS_DATABASE || 'device-loan-db',
          container: process.env.COSMOS_USER_CONTAINER || 'users',
          key: process.env.COSMOS_KEY || ''
        };

        this.userRepo = await CosmosUserRepo.create(options);
      } else {
        // For now, return a simple mock
        const mockRepo: UserRepo = {
          getById: async () => { throw new Error('User operations require Cosmos DB configuration'); },
          getByEmail: async () => { throw new Error('User operations require Cosmos DB configuration'); },
          create: async () => { throw new Error('User operations require Cosmos DB configuration'); },
          update: async () => { throw new Error('User operations require Cosmos DB configuration'); },
          list: async () => { throw new Error('User operations require Cosmos DB configuration'); }
        };
        this.userRepo = mockRepo;
      }
    }
    return this.userRepo;
  }

  static reset(): void {
    this.deviceRepo = null;
    this.loanRepo = null;
    this.userRepo = null;
  }
}

export { AppServices };
