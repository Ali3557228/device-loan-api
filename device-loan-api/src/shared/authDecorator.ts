import { HttpRequest, HttpResponseInit } from '@azure/functions';
import { authenticateRequest, hasRole, AuthUser } from './auth';

export function authenticate(handler: Function) {
  return async function (
    request: HttpRequest,
    context: any
  ): Promise<HttpResponseInit> {
    const user = await authenticateRequest(request);

    if (!user) {
      return {
        status: 401,
        jsonBody: { error: 'Unauthorized - valid Bearer token required' },
      };
    }

    // Add user to request context
    context.user = user;

    return handler(request, context);
  };
}

export function authorize(roles: string[]) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (request: HttpRequest, context: any) {
      const user = context.user;

      if (!user || !roles.some((role) => user.roles.includes(role))) {
        return {
          status: 403,
          jsonBody: { error: 'Forbidden - insufficient permissions' },
        };
      }

      return originalMethod.apply(this, [request, context]);
    };

    return descriptor;
  };
}
