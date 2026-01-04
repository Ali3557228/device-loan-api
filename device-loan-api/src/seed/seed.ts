import { AppServices } from '../config/appServices';
import { createDevice } from '../domain/device';
import { testDevices } from './test-data';

async function seedDatabase() {
  console.log('Starting database seeding...');
  
  try {
    const deviceRepo = await AppServices.getDeviceRepo();

    console.log('Seeding devices...');
    for (const deviceData of testDevices) {
      try {
        const device = createDevice(deviceData);
        await deviceRepo.create(device);
        console.log(`Created device: ${device.name} (${device.serialNumber})`);
      } catch (error: any) {
        console.log(`Skipping device ${deviceData.id}: ${error.message}`);
      }
    }

    console.log('✅ Database seeding completed!');
    console.log(`Total devices: ${testDevices.length}`);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  seedDatabase();
}

export { seedDatabase };
