import { Device, createDevice } from '../domain/device';
import { DeviceRepo } from '../domain/device-repo';

export interface DeviceDeps {
  deviceRepo: DeviceRepo;
}

export async function createNewDevice(
  deps: DeviceDeps,
  params: {
    id: string;
    name: string;
    type: Device['type'];
    serialNumber: string;
    manufacturer: string;
    model: string;
    location: string;
    purchaseDate: Date;
    specifications?: Record<string, any>;
  }
): Promise<Device> {
  const existing = await deps.deviceRepo.getBySerialNumber(params.serialNumber);
  if (existing) {
    throw new Error(`Device with serial number ${params.serialNumber} already exists`);
  }

  const device = createDevice(params);
  return await deps.deviceRepo.create(device);
}

export async function listAvailableDevices(
  deps: DeviceDeps,
  type?: string
): Promise<Device[]> {
  return await deps.deviceRepo.list('available', type);
}

export async function getDeviceDetails(
  deps: DeviceDeps,
  deviceId: string
): Promise<Device> {
  const device = await deps.deviceRepo.getById(deviceId);
  if (!device) {
    throw new Error(`Device ${deviceId} not found`);
  }
  return device;
}
