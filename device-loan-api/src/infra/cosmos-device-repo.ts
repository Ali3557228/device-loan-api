import { Device } from '../domain/device';
import { DeviceRepo } from '../domain/device-repo';
import { CosmosClient, Container } from '@azure/cosmos';

export interface CosmosDeviceRepoOptions {
  endpoint: string;
  database: string;
  container: string;
  key?: string;
}

export class CosmosDeviceRepo implements DeviceRepo {
  private container: Container;

  private constructor(container: Container) {
    this.container = container;
  }

  static async create(options: CosmosDeviceRepoOptions): Promise<CosmosDeviceRepo> {
    const client = new CosmosClient({
      endpoint: options.endpoint,
      key: options.key
    });

    const database = client.database(options.database);
    const container = database.container(options.container);
    return new CosmosDeviceRepo(container);
  }

  async create(device: Device): Promise<Device> {
    const { resource } = await this.container.items.create({
      ...device,
      partitionKey: device.id
    });
    return resource as unknown as Device;
  }

  async getById(id: string): Promise<Device | null> {
    try {
      const { resource } = await this.container.item(id, id).read();
      return resource as unknown as Device | null;
    } catch (error) {
      if ((error as any).code === 404) {
        return null;
      }
      throw error;
    }
  }

  async getBySerialNumber(serialNumber: string): Promise<Device | null> {
    const query = {
      query: 'SELECT * FROM c WHERE c.serialNumber = @serialNumber',
      parameters: [{ name: '@serialNumber', value: serialNumber }]
    };

    const { resources } = await this.container.items.query(query).fetchAll();
    return resources.length > 0 ? resources[0] as unknown as Device : null;
  }

  async list(status?: Device['status'], type?: string): Promise<Device[]> {
    let query = 'SELECT * FROM c WHERE 1=1';
    const parameters = [];

    if (status) {
      query += ' AND c.status = @status';
      parameters.push({ name: '@status', value: status });
    }

    if (type) {
      query += ' AND c.type = @type';
      parameters.push({ name: '@type', value: type });
    }

    query += ' ORDER BY c.name';

    const { resources } = await this.container.items
      .query({ query, parameters })
      .fetchAll();

    return resources as unknown as Device[];
  }

  async updateStatus(id: string, status: Device['status']): Promise<Device> {
    // Use optimistic concurrency with retry logic
    const maxRetries = 3;
    let lastError: Error;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        // 1. Read the current device with etag
        const { resource: currentDevice } = await this.container.item(id, id).read<Device>();
        
        if (!currentDevice) {
          throw new Error(`Device ${id} not found`);
        }

        // 2. Check if device is available (business logic)
        if (currentDevice.status !== 'available' && status === 'on_loan') {
          throw new Error(`Device ${id} is not available for loan. Current status: ${currentDevice.status}`);
        }

        // 3. Prepare updated device
        const updatedDevice = {
          ...currentDevice,
          status,
          updatedAt: new Date()
        };

        // 4. Replace with etag for optimistic concurrency
        // If etag doesn't match, CosmosDB will throw 412 Precondition Failed
        const { resource } = await this.container.item(id, id).replace(updatedDevice, {
          accessCondition: {
            type: 'IfMatch',
            condition: currentDevice._etag
          }
        });

        return resource as unknown as Device;

      } catch (error: any) {
        lastError = error;
        
        // If it's a precondition failed error (etag mismatch), retry
        if (error.code === 412) {
          // Wait a bit before retry (exponential backoff)
          await new Promise(resolve => setTimeout(resolve, 50 * (attempt + 1)));
          continue;
        }
        
        // For other errors, throw immediately
        throw error;
      }
    }

    // If we've exhausted all retries
    throw new Error(`Failed to update device status after ${maxRetries} attempts. Last error: ${lastError?.message}`);
  }

  async update(device: Device): Promise<Device> {
    const { resource } = await this.container.item(device.id, device.id).replace({
      ...device,
      partitionKey: device.id
    });
    return resource as unknown as Device;
  }

  // New method: Reserve device with concurrency control
  async reserveDevice(id: string): Promise<Device> {
    return this.updateStatus(id, 'on_loan');
  }

  // New method: Release device with concurrency control  
  async releaseDevice(id: string): Promise<Device> {
    return this.updateStatus(id, 'available');
  }
}
