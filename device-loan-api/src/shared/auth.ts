import { HttpRequest } from '@azure/functions';
import jwt from 'jsonwebtoken';
import jwksClient from 'jwks-rsa';

// Auth0 configuration
const AUTH0_DOMAIN = process.env.AUTH0_DOMAIN || 'your-tenant.auth0.com';
const AUTH0_AUDIENCE =
  process.env.AUTH0_AUDIENCE || 'https://api.campus-device-loan.com';

// Create JWKS client
const client = jwksClient({
  jwksUri: `https://${AUTH0_DOMAIN}/.well-known/jwks.json`,
});

function getKey(header: any, callback: any) {
  client.getSigningKey(header.kid, (err, key: any) => {
    const signingKey = key?.getPublicKey();
    callback(null, signingKey);
  });
}

export interface AuthUser {
  sub: string;
  email: string;
  roles: string[];
  permissions: string[];
}

export async function authenticateRequest(
  request: HttpRequest
): Promise<AuthUser | null> {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.split(' ')[1];

    return new Promise((resolve, reject) => {
      jwt.verify(
        token,
        getKey,
        {
          audience: AUTH0_AUDIENCE,
          issuer: `https://${AUTH0_DOMAIN}/`,
          algorithms: ['RS256'],
        },
        (err, decoded: any) => {
          if (err) {
            reject(err);
          } else {
            resolve({
              sub: decoded.sub,
              email:
                decoded.email ||
                decoded['https://api.campus-device-loan.com/email'],
              roles: decoded['https://api.campus-device-loan.com/roles'] || [],
              permissions: decoded.permissions || [],
            });
          }
        }
      );
    });
  } catch (error) {
    console.error('Authentication error:', error);
    return null;
  }
}

// Renamed to avoid conflict
export function hasRole(user: AuthUser | null, requiredRole: string): boolean {
  if (!user) return false;
  return user.roles.includes(requiredRole);
}

export function hasAnyRole(user: AuthUser | null, roles: string[]): boolean {
  if (!user) return false;
  return roles.some((role) => user.roles.includes(role));
}
