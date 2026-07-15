import express from 'express';
import { authMiddleware, roleMiddleware } from '../middlewares/auth.js';
import { ListingController } from '../controllers/listings.js';

const router = express.Router();

// Public routes
router.get('/', ListingController.getListings);
router.get('/stats', ListingController.getStats);
router.get('/:id', ListingController.getListingById);

// Owner routes (protected)
router.post('/', authMiddleware, roleMiddleware('owner'), ListingController.createListing);
router.get('/owner/my-listings', authMiddleware, roleMiddleware('owner'), ListingController.getOwnerListings);
router.put('/:id', authMiddleware, roleMiddleware('owner'), ListingController.updateListing);
router.delete('/:id', authMiddleware, roleMiddleware('owner'), ListingController.deleteListing);
router.patch('/:id/fill', authMiddleware, roleMiddleware('owner'), ListingController.fillListing);

export default router;