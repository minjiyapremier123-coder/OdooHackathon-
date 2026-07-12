import { Request, Response } from 'express';
import { prisma } from '../db';

export const getTrips = async (req: Request, res: Response) => {
  try {
    const trips = await prisma.trip.findMany({
      include: {
        vehicle: true,
        driver: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(trips);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch trips' });
  }
};

export const dispatchTrip = async (req: Request, res: Response) => {
  try {
    const { tripId, source, destination, cargoWeight, distanceKm, vehicleId, driverId } = req.body;

    const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
    if (vehicle && cargoWeight > vehicle.capacityKg) {
      return res.status(400).json({ error: 'Cargo weight exceeds vehicle capacity' });
    }

    const newTrip = await prisma.trip.create({
      data: {
        tripId,
        source,
        destination,
        cargoWeight,
        distanceKm,
        status: 'Dispatched',
        vehicleId,
        driverId
      }
    });

    await prisma.vehicle.update({ where: { id: vehicleId }, data: { status: 'On Trip' }});
    await prisma.driver.update({ where: { id: driverId }, data: { status: 'On Trip' }});

    res.status(201).json(newTrip);
  } catch (error) {
    res.status(500).json({ error: 'Failed to dispatch trip' });
  }
};