import { PrismaClient, VehicleStatus, DriverStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // 1. Seed Vehicles
  await prisma.vehicle.upsert({
    where: { registrationNo: 'VAN-05' },
    update: {},
    create: {
      registrationNo: 'VAN-05',
      nameModel: 'Ford Transit',
      type: 'Van',
      maxLoadCapacityKg: 500,
      odometerKm: 120500,
      acquisitionCost: 25000,
      status: VehicleStatus.AVAILABLE,
    },
  });

  await prisma.vehicle.upsert({
    where: { registrationNo: 'TRUCK-11' },
    update: {},
    create: {
      registrationNo: 'TRUCK-11',
      nameModel: 'Scania R450',
      type: 'Truck',
      maxLoadCapacityKg: 5000,
      odometerKm: 345100,
      acquisitionCost: 85000,
      status: VehicleStatus.IN_SHOP,
    },
  });

  // 2. Seed Drivers
  await prisma.driver.upsert({
    where: { licenseNumber: 'DL-092384' },
    update: {},
    create: {
      name: 'John Doe',
      licenseNumber: 'DL-092384',
      licenseCategory: 'Heavy Vehicle',
      licenseExpiry: new Date('2028-12-31'),
      contactNumber: '555-0192',
      safetyScore: 94,
      status: DriverStatus.AVAILABLE,
    },
  });

  await prisma.driver.upsert({
    where: { licenseNumber: 'DL-110293' },
    update: {},
    create: {
      name: 'Sarah Smith',
      licenseNumber: 'DL-110293',
      licenseCategory: 'Medium Vehicle',
      licenseExpiry: new Date('2027-06-30'),
      contactNumber: '555-0844',
      safetyScore: 98,
      status: DriverStatus.AVAILABLE,
    },
  });

  console.log('✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    throw e;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });