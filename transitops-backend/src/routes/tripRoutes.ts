import { Router } from 'express';
import { getTrips, dispatchTrip } from '../controllers/tripController';

const router = Router();

router.get('/', getTrips);
router.post('/dispatch', dispatchTrip);

export default router;