// We'll test the actual functions by mocking their dependencies properly

// Mock the use cases
jest.mock('../../src/app/device-use-cases', () => ({
  listAvailableDevices: jest.fn(),
  getDeviceDetails: jest.fn(),
  createNewDevice: jest.fn()
}));

// Mock AppServices
jest.mock('../../src/config/appServices', () => ({
  AppServices: {
    getDeviceRepo: jest.fn(() => ({})),
    getLoanRepo: jest.fn(() => ({})),
    getUserRepo: jest.fn(() => ({}))
  }
}));

import { listDevices, getDevice } from '../../src/functions/devices-http';
import * as deviceUseCases from '../../src/app/device-use-cases';

// Mock context
const mockContext = {
  error: jest.fn(),
  log: jest.fn()
};

describe('Devices API Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('listDevices', () => {
    test('should return list of devices successfully', async () => {
      // Mock the use case to return devices
      (deviceUseCases.listAvailableDevices as jest.Mock).mockResolvedValue([
        { id: 'device-1', name: 'Laptop', available: true },
        { id: 'device-2', name: 'Tablet', available: false }
      ]);

      const mockRequest = {
        query: new Map([['type', 'laptop']]),
        headers: new Map()
      } as any;

      const response = await listDevices(mockRequest, mockContext as any);
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.jsonBody)).toBe(true);
      expect(response.jsonBody).toHaveLength(2);
    });

    test('should handle errors gracefully', async () => {
      // Mock the use case to throw an error
      (deviceUseCases.listAvailableDevices as jest.Mock).mockRejectedValue(
        new Error('Database connection failed')
      );

      const mockRequest = {
        query: new Map(),
        headers: new Map()
      } as any;

      const response = await listDevices(mockRequest, mockContext as any);
      
      expect(response.status).toBe(500);
      expect(response.jsonBody).toHaveProperty('error');
      expect(mockContext.error).toHaveBeenCalled();
    });
  });

  describe('getDevice', () => {
    test('should return device when found', async () => {
      // Mock successful device retrieval
      (deviceUseCases.getDeviceDetails as jest.Mock).mockResolvedValue({
        id: 'device-1',
        name: 'Laptop',
        available: true
      });

      const mockRequest = {
        params: { deviceId: 'device-1' },
        headers: new Map()
      } as any;

      const response = await getDevice(mockRequest, mockContext as any);
      
      expect(response.status).toBe(200);
      expect(response.jsonBody).toHaveProperty('id', 'device-1');
    });

    test('should return 404 when device not found', async () => {
      // Mock device not found error
      (deviceUseCases.getDeviceDetails as jest.Mock).mockRejectedValue(
        new Error('Device not found')
      );

      const mockRequest = {
        params: { deviceId: 'nonexistent' },
        headers: new Map()
      } as any;

      const response = await getDevice(mockRequest, mockContext as any);
      
      expect(response.status).toBe(404);
      expect(response.jsonBody).toHaveProperty('error', 'Device not found');
    });

    test('should return 500 for other errors', async () => {
      // Mock other error
      (deviceUseCases.getDeviceDetails as jest.Mock).mockRejectedValue(
        new Error('Internal server error')
      );

      const mockRequest = {
        params: { deviceId: 'device-1' },
        headers: new Map()
      } as any;

      const response = await getDevice(mockRequest, mockContext as any);
      
      expect(response.status).toBe(500);
      expect(response.jsonBody).toHaveProperty('error', 'Internal server error');
    });
  });
});
