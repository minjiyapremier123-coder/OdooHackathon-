import { Request, Response } from 'express';
import { prisma } from '../db';

export const getVehicles = async (req: Request, res: Response) => {
  try {
    const vehicles = await prisma.vehicle.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch vehicles' });
  }
};

export const createVehicle = async (req: Request, res: Response) => {
  try {
    const { plateNo, makeModel, capacityKg } = req.body;
    const newVehicle = await prisma.vehicle.create({
      data: { plateNo, makeModel, capacityKg }
    });
    res.status(201).json(newVehicle);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create vehicle' });
  }
};