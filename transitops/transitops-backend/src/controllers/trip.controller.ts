import { Request, Response } from 'express';
import { PrismaClient, VehicleStatus, DriverStatus, TripStatus } from '@prisma/client';

const prisma = new PrismaClient();

export const dispatchTrip = async (req: Request, res: Response) => {
  const { vehicleId, driverId, source, destination, cargoWeightKg, plannedDistanceKm } = req.body;

  try {
    const result = await prisma.$transaction(async (tx) => {
      // Vehicle validation
      const vehicle = await tx.vehicle.findUnique({ where: { id: vehicleId } });
      if (!vehicle || vehicle.status !== VehicleStatus.AVAILABLE) {
        throw new Error("Vehicle is not available for dispatch.");
      }
      if (cargoWeightKg > vehicle.maxLoadCapacityKg) {
        throw new Error(`Cargo weight (${cargoWeightKg}kg) exceeds max vehicle capacity (${vehicle.maxLoadCapacityKg}kg).`);
      }

      // Driver validation
      const driver = await tx.driver.findUnique({ where: { id: driverId } });
      if (!driver || driver.status !== DriverStatus.AVAILABLE) {
        throw new Error("Driver is not available.");
      }
      if (new Date(driver.licenseExpiry) < new Date()) {
        throw new Error("Driver license is expired.");
      }

      const count = await tx.trip.count();
      const tripNumber = `TR${String(count + 1).padStart(3, '0')}`;

      const trip = await tx.trip.create({
        data: {
          tripNumber,
          source,
          destination,
          cargoWeightKg,
          plannedDistanceKm,
          vehicleId,
          driverId,
          status: TripStatus.DISPATCHED,
        },
      });

      await tx.vehicle.update({ where: { id: vehicleId }, data: { status: VehicleStatus.ON_TRIP } });
      await tx.driver.update({ where: { id: driverId }, data: { status: DriverStatus.ON_TRIP } });

      return trip;
    });

    return res.status(201).json({ success: true, data: result });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};