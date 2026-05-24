import { Router } from 'express';
import { createGroup, getGroup } from '../controllers/groupController';
import { startTrip, endTrip, cancelTrip } from '../controllers/tripController';

const router = Router();

// Group routes
router.post('/groups', createGroup);
router.get('/groups/:code', getGroup);

// Trip routes
router.post('/trips', startTrip);
router.post('/trips/:id/end', endTrip);
router.post('/trips/:id/cancel', cancelTrip);

export default router;
