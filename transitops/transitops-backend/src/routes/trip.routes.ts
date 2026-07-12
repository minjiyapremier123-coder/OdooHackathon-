import { Router } from 'express';
import { dispatchTrip } from '../controllers/trip.controller.js';

const router = Router();
router.post('/dispatch', dispatchTrip);

export default router;