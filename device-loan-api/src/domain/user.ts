export interface User {
  id: string;
  email: string;
  name: string;
  department: string;
  role: 'student' | 'staff' | 'faculty' | 'admin';
  maxConcurrentLoans: number;
  activeLoans: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export function createUser(params: {
  id: string;
  email: string;
  name: string;
  department: string;
  role: User['role'];
  maxConcurrentLoans?: number;
}): User {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(params.email)) {
    throw new Error('Invalid email format');
  }
  
  const defaultMaxLoans = {
    student: 2,
    staff: 5,
    faculty: 5,
    admin: 10
  };
  
  const now = new Date();
  
  return {
    id: params.id,
    email: params.email.trim().toLowerCase(),
    name: params.name.trim(),
    department: params.department.trim(),
    role: params.role,
    maxConcurrentLoans: params.maxConcurrentLoans || defaultMaxLoans[params.role],
    activeLoans: 0,
    isActive: true,
    createdAt: now,
    updatedAt: now
  };
}

export function canBorrowDevice(user: User): boolean {
  return user.isActive && user.activeLoans < user.maxConcurrentLoans;
}
