import { Loan, createLoan } from '../domain/loan';
import { DeviceRepo } from '../domain/device-repo';
import { LoanRepo } from '../domain/loan-repo';
import { UserRepo } from '../domain/user-repo';

export interface LoanDeps {
  deviceRepo: DeviceRepo;
  loanRepo: LoanRepo;
  userRepo: UserRepo;
}

export async function createNewLoan(
  deps: LoanDeps,
  params: {
    id: string;
    deviceId: string;
    userId: string;
    loanDate: Date;
    dueDate: Date;
    conditionAtLoan: string;
    notes?: string;
  }
): Promise<Loan> {
  // Check user exists and can borrow
  const user = await deps.userRepo.getById(params.userId);
  if (!user) {
    throw new Error(`User ${params.userId} not found`);
  }
  
  if (user.activeLoans >= user.maxConcurrentLoans) {
    throw new Error(`User ${params.userId} has reached maximum concurrent loans`);
  }

  // Try to reserve the device with concurrency control
  // This will throw if device is not available or has been reserved by another request
  const reservedDevice = await deps.deviceRepo.updateStatus(params.deviceId, 'on_loan');
  
  // If we get here, device was successfully reserved
  // Now create the loan
  const loan = createLoan(params);
  
  // Update user's active loan count
  const updatedUser = { ...user, activeLoans: user.activeLoans + 1, updatedAt: new Date() };
  await deps.userRepo.update(updatedUser);

  // Save the loan
  return await deps.loanRepo.create(loan);
}

export async function listActiveLoans(deps: LoanDeps): Promise<Loan[]> {
  // This would typically filter by active status
  // For now, return all loans
  return await deps.loanRepo.listActive();
}
