import express from 'express';
import {
  createTrip,
  getMyTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  addPlace,
  removePlace,
  inviteMember,
  removeMember
} from '../controllers/trip.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect); // All routes require authentication

router.post('/', createTrip);
router.get('/', getMyTrips);
router.get('/:id', getTripById);
router.put('/:id', updateTrip);
router.delete('/:id', deleteTrip);

router.post('/:id/places', addPlace);
router.delete('/:id/places/:placeId', removePlace);

router.post('/:id/invite', inviteMember);
router.delete('/:id/members/:userId', removeMember);

export default router;


