import { DeviceRepo } from '../domain/device-repo';
import { LoanRepo } from '../domain/loan-repo';
import { UserRepo } from '../domain/user-repo';
import { CosmosDeviceRepo, CosmosDeviceRepoOptions } from '../infra/cosmos-device-repo';
import { CosmosLoanRepo, CosmosLoanRepoOptions } from '../infra/cosmos-loan-repo';
import { CosmosUserRepo, CosmosUserRepoOptions } from '../infra/cosmos-user-repo';

class AppServices {
  private static deviceRepo: DeviceRepo | null = null;
  private static loanRepo: LoanRepo | null = null;
  private static userRepo: UserRepo | null = null;

  static async getDeviceRepo(): Promise<DeviceRepo> {
    if (!this.deviceRepo) {
      const options: CosmosDeviceRepoOptions = {
        endpoint: process.env.COSMOS_ENDPOINT || '',
        database: process.env.COSMOS_DATABASE || 'device-loan-db',
        container: process.env.COSMOS_DEVICE_CONTAINER || 'devices',
        key: process.env.COSMOS_KEY
      };

      if (!options.endpoint) {
        throw new Error('COSMOS_ENDPOINT environment variable is required');
      }

      this.deviceRepo = await CosmosDeviceRepo.create(options);
    }
    return this.deviceRepo;
  }

  static async getLoanRepo(): Promise<LoanRepo> {
    if (!this.loanRepo) {
      const options: CosmosLoanRepoOptions = {
        endpoint: process.env.COSMOS_ENDPOINT || '',
        database: process.env.COSMOS_DATABASE || 'device-loan-db',
        container: process.env.COSMOS_LOAN_CONTAINER || 'loans',
        key: process.env.COSMOS_KEY
      };

      this.loanRepo = await CosmosLoanRepo.create(options);
    }
    return this.loanRepo;
  }

  static async getUserRepo(): Promise<UserRepo> {
    if (!this.userRepo) {
      const options: CosmosUserRepoOptions = {
        endpoint: process.env.COSMOS_ENDPOINT || '',
        database: process.env.COSMOS_DATABASE || 'device-loan-db',
        container: process.env.COSMOS_USER_CONTAINER || 'users',
        key: process.env.COSMOS_KEY
      };

      this.userRepo = await CosmosUserRepo.create(options);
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
