import { authenticateRequest, hasRole } from '../../src/shared/auth';

// Mock HttpRequest
const createMockRequest = (authHeader: string | null) => ({
  headers: {
    get: (name: string) => name === 'authorization' ? authHeader : null
  }
});

describe('Authentication Tests', () => {
  test('authenticateRequest returns null when no authorization header', async () => {
    const request = createMockRequest(null);
    const user = await authenticateRequest(request as any);
    expect(user).toBeNull();
  });

  test('authenticateRequest returns null when authorization header does not start with Bearer', async () => {
    const request = createMockRequest('Invalid token');
    const user = await authenticateRequest(request as any);
    expect(user).toBeNull();
  });

  test('authenticateRequest returns AuthUser when valid Bearer token is provided', async () => {
    const request = createMockRequest('Bearer valid-token-123');
    const user = await authenticateRequest(request as any);
    expect(user).not.toBeNull();
    expect(user).toHaveProperty('sub');
    expect(user).toHaveProperty('email');
    expect(user).toHaveProperty('roles');
  });

  test('requireRole returns false when user is null', () => {
    const result = hasRole(null, 'staff');
    expect(result).toBe(false);
  });

  test('requireRole returns true when user has required role', () => {
    const user = {
      sub: '123',
      email: 'test@test.com',
      roles: ['staff', 'student'],
      permissions: []
    };
    const result = hasRole(user, 'staff');
    expect(result).toBe(true);
  });

  test('requireRole returns false when user does not have required role', () => {
    const user = {
      sub: '123',
      email: 'test@test.com',
      roles: ['student'],
      permissions: []
    };
    const result = hasRole(user, 'staff');
    expect(result).toBe(false);
  });
});
