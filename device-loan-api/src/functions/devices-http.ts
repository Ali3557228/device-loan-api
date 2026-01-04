import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions';
import { AppServices } from '../config/appServices';
import { createNewDevice, listAvailableDevices, getDeviceDetails } from '../app/device-use-cases';
import { authenticate } from '../shared/authDecorator';

export async function listDevices(
  request: HttpRequest,
  context: InvocationContext
): Promise<HttpResponseInit> {
  try {
    const deviceRepo = await AppServices.getDeviceRepo();
    const type = request.query.get('type');
    
    const devices = await listAvailableDevices({ deviceRepo }, type || undefined);
    
    return {
      status: 200,
      jsonBody: devices,
      headers: {
        'Content-Type': 'application/json'
      }
    };
  } catch (error: any) {
    context.error('Error listing devices:', error);
    return {
      status: 500,
      jsonBody: { error: 'Internal server error', message: error.message }
    };
  }
}

export async function getDevice(
  request: HttpRequest,
  context: InvocationContext
): Promise<HttpResponseInit> {
  try {
    const deviceId = request.params.deviceId;
    
    const deviceRepo = await AppServices.getDeviceRepo();
    const device = await getDeviceDetails({ deviceRepo }, deviceId);
    
    return {
      status: 200,
      jsonBody: device
    };
  } catch (error: any) {
    if (error.message.includes('not found')) {
      return {
        status: 404,
        jsonBody: { error: 'Device not found' }
      };
    }
    return {
      status: 500,
      jsonBody: { error: 'Internal server error' }
    };
  }
}

// Handler for creating devices (will be wrapped with auth)
async function createDeviceHandler(
  request: HttpRequest,
  context: InvocationContext & { user?: any }
): Promise<HttpResponseInit> {
  try {
    const body = await request.json() as any;
    
    const deviceRepo = await AppServices.getDeviceRepo();
    const device = await createNewDevice({ deviceRepo }, {
      ...body,
      purchaseDate: new Date(body.purchaseDate || Date.now())
    });
    
    return {
      status: 201,
      jsonBody: device
    };
  } catch (error: any) {
    if (error.message.includes('already exists')) {
      return {
        status: 409,
        jsonBody: { error: error.message }
      };
    }
    return {
      status: 500,
      jsonBody: { error: 'Internal server error' }
    };
  }
}

// Create wrapped handler with authentication
// Note: The authorize decorator in authDecorator.ts requires a user context
// We'll use a simpler approach for now
const createDevice = authenticate(createDeviceHandler);

// Register functions
app.http('listDevices', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'devices',
  handler: listDevices
});

app.http('getDevice', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'devices/{deviceId}',
  handler: getDevice
});

app.http('createDevice', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'devices',
  handler: createDevice
});
