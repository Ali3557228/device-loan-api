import { Device } from '../domain/device';
import { DeviceRepo } from '../domain/device-repo';

export class MemoryDeviceRepo implements DeviceRepo {
  private devices: Map<string, Device> = new Map();

  async create(device: Device): Promise<Device> {
    this.devices.set(device.id, device);
    return device;
  }

  async getById(id: string): Promise<Device | null> {
    return this.devices.get(id) || null;
  }

  async getBySerialNumber(serialNumber: string): Promise<Device | null> {
    for (const device of this.devices.values()) {
      if (device.serialNumber === serialNumber) {
        return device;
      }
    }
    return null;
  }

  async list(status?: Device['status'], type?: string): Promise<Device[]> {
    let devices = Array.from(this.devices.values());
    
    if (status) {
      devices = devices.filter(d => d.status === status);
    }
    
    if (type) {
      devices = devices.filter(d => d.type === type);
    }
    
    return devices;
  }

  async updateStatus(id: string, status: Device['status']): Promise<Device> {
    const device = await this.getById(id);
    if (!device) {
      throw new Error(`Device ${id} not found`);
    }
    const updated = { ...device, status, updatedAt: new Date() };
    this.devices.set(id, updated);
    return updated;
  }

  async update(device: Device): Promise<Device> {
    this.devices.set(device.id, device);
    return device;
  }
}
