import { Router } from 'express';
import { getDrivers } from '../controllers/driverController';

const router = Router();

router.get('/', getDrivers);

export default router;