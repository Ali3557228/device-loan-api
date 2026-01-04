import { Device } from './device';

export interface DeviceRepo {
  create(device: Device): Promise<Device>;
  getById(id: string): Promise<Device | null>;
  getBySerialNumber(serialNumber: string): Promise<Device | null>;
  list(status?: Device['status'], type?: string): Promise<Device[]>;
  updateStatus(id: string, status: Device['status']): Promise<Device>;
  update(device: Device): Promise<Device>;
}
