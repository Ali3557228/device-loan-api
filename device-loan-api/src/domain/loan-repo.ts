import { Loan } from './loan';

export interface LoanRepo {
  create(loan: Loan): Promise<Loan>;
  getById(id: string): Promise<Loan | null>;
  listByDevice(deviceId: string): Promise<Loan[]>;
  listByUser(userId: string): Promise<Loan[]>;
  listActive(): Promise<Loan[]>;
  update(loan: Loan): Promise<Loan>;
}
