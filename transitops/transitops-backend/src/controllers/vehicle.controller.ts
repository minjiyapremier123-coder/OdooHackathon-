import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getVehicles = async (_req: Request, res: Response) => {
  try {
    const vehicles = await prisma.vehicle.findMany();
    return res.json({ success: true, data: vehicles });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createVehicle = async (req: Request, res: Response) => {
  try {
    const vehicle = await prisma.vehicle.create({ data: req.body });
    return res.status(201).json({ success: true, data: vehicle });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};