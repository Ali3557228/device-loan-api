export interface Device {
  id: string;
  name: string;
  type: 'laptop' | 'tablet' | 'phone' | 'camera' | 'vr_headset' | 'other';
  serialNumber: string;
  manufacturer: string;
  model: string;
  status: 'available' | 'on_loan' | 'maintenance' | 'retired';
  location: string;
  purchaseDate: Date;
  lastMaintenance?: Date;
  specifications: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  // CosmosDB metadata (added by CosmosDB)
  _etag?: string;
  _ts?: number;
}

export function createDevice(params: {
  id: string;
  name: string;
  type: Device['type'];
  serialNumber: string;
  manufacturer: string;
  model: string;
  location: string;
  purchaseDate: Date;
  specifications?: Record<string, any>;
}): Device {
  const now = new Date();
  
  if (!params.id || params.id.trim().length === 0) {
    throw new Error('Device ID is required');
  }
  
  if (!params.serialNumber || params.serialNumber.trim().length === 0) {
    throw new Error('Serial number is required');
  }
  
  return {
    id: params.id,
    name: params.name.trim(),
    type: params.type,
    serialNumber: params.serialNumber.trim(),
    manufacturer: params.manufacturer.trim(),
    model: params.model.trim(),
    status: 'available',
    location: params.location.trim(),
    purchaseDate: params.purchaseDate,
    specifications: params.specifications || {},
    createdAt: now,
    updatedAt: now
  };
}

export function updateDeviceStatus(
  device: Device,
  newStatus: Device['status'],
  maintenanceDate?: Date
): Device {
  return {
    ...device,
    status: newStatus,
    lastMaintenance: newStatus === 'maintenance' ? maintenanceDate || new Date() : device.lastMaintenance,
    updatedAt: new Date()
  };
}
