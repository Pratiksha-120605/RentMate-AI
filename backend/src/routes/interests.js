import express from 'express';
import { authMiddleware, roleMiddleware } from '../middlewares/auth.js';
import { InterestController } from '../controllers/interests.js';

const router = express.Router();

// Protected routes (tenants and owners)
router.post('/', authMiddleware, InterestController.expressInterest);
router.put('/:id/status', authMiddleware, roleMiddleware('owner'), InterestController.updateInterestStatus);
router.get('/tenant/my-interests', authMiddleware, roleMiddleware('tenant'), InterestController.getInterestsForTenant);
router.get('/owner/my-interests', authMiddleware, roleMiddleware('owner'), InterestController.getInterestsForOwner);
router.get('/stats', authMiddleware, InterestController.getStats);

export default router;
