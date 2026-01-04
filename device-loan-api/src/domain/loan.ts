export interface Loan {
  id: string;
  deviceId: string;
  userId: string;
  loanDate: Date;
  dueDate: Date;
  returnDate?: Date;
  status: 'active' | 'returned' | 'overdue' | 'lost' | 'damaged';
  conditionAtLoan: string;
  conditionAtReturn?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export function createLoan(params: {
  id: string;
  deviceId: string;
  userId: string;
  loanDate: Date;
  dueDate: Date;
  conditionAtLoan: string;
  notes?: string;
}): Loan {
  if (params.dueDate <= params.loanDate) {
    throw new Error('Due date must be after loan date');
  }
  
  const now = new Date();
  
  return {
    id: params.id,
    deviceId: params.deviceId,
    userId: params.userId,
    loanDate: params.loanDate,
    dueDate: params.dueDate,
    status: 'active',
    conditionAtLoan: params.conditionAtLoan,
    notes: params.notes,
    createdAt: now,
    updatedAt: now
  };
}

export function returnLoan(
  loan: Loan,
  returnDate: Date,
  conditionAtReturn: string,
  status: Loan['status'] = 'returned'
): Loan {
  if (returnDate < loan.loanDate) {
    throw new Error('Return date cannot be before loan date');
  }
  
  return {
    ...loan,
    returnDate,
    conditionAtReturn,
    status,
    updatedAt: new Date()
  };
}
