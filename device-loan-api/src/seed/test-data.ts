export const testDevices = [
  {
    id: 'device-001',
    name: 'MacBook Pro 16"',
    type: 'laptop' as const,
    serialNumber: 'MBP16-2023-001',
    manufacturer: 'Apple',
    model: 'MacBook Pro 16-inch',
    location: 'Tech Lab A',
    purchaseDate: new Date('2023-01-15'),
    specifications: {
      processor: 'M2 Pro',
      memory: '32GB',
      storage: '1TB SSD',
      os: 'macOS Ventura'
    }
  },
  {
    id: 'device-002',
    name: 'iPad Pro 12.9"',
    type: 'tablet' as const,
    serialNumber: 'IPAD12-2023-002',
    manufacturer: 'Apple',
    model: 'iPad Pro 12.9-inch',
    location: 'Media Center',
    purchaseDate: new Date('2023-02-20'),
    specifications: {
      storage: '256GB',
      cellular: true,
      pencil: '2nd Generation'
    }
  },
  {
    id: 'device-003',
    name: 'Canon EOS R5',
    type: 'camera' as const,
    serialNumber: 'CANON-R5-003',
    manufacturer: 'Canon',
    model: 'EOS R5',
    location: 'Media Center',
    purchaseDate: new Date('2022-11-10'),
    specifications: {
      sensor: '45MP Full Frame',
      video: '8K',
      lens: 'RF 24-70mm f/2.8'
    }
  }
];
