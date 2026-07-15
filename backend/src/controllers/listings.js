import { asyncHandler, AppError } from '../middlewares/errorHandler.js';
import { ListingService } from '../services/listings.js';
import { logger } from '../utils/logger.js';

const listingService = new ListingService();

export class ListingController {
  static getListings = asyncHandler(async (req, res) => {
    const { location, roomType, furnishingStatus, minRent, maxRent, status, limit, skip, q } = req.query;
    const filters = {
      location,
      roomType,
      furnishingStatus,
      minRent: minRent ? parseInt(minRent) : undefined,
      maxRent: maxRent ? parseInt(maxRent) : undefined,
      status,
      limit: parseInt(limit) || 50,
      skip: parseInt(skip) || 0,
      q,
    };

    const listings = await listingService.getListings(filters);
    res.status(200).json({ success: true, data: listings });
  });

  static getListingById = asyncHandler(async (req, res) => {
    const listing = await listingService.getListingById(req.params.id);
    res.status(200).json({ success: true, data: listing });
  });

  static createListing = asyncHandler(async (req, res) => {
    const { title, description, location, rent, roomType, furnishingStatus, photos, amenities, availableFrom } = req.body;

    if (!title || !location || !rent || !roomType) {
      throw new AppError('Title, location, rent, and roomType are required', 400);
    }

    const listing = await listingService.createListing(
      { title, description, location, rent, roomType, furnishingStatus, photos, amenities, availableFrom },
      req.user.userId
    );

    res.status(201).json({ success: true, data: listing });
  });

  static updateListing = asyncHandler(async (req, res) => {
    const listing = await listingService.updateListing(req.params.id, req.user.userId, req.body);
    res.status(200).json({ success: true, data: listing });
  });

  static deleteListing = asyncHandler(async (req, res) => {
    const result = await listingService.deleteListing(req.params.id, req.user.userId);
    res.status(200).json({ success: true, ...result });
  });

  static fillListing = asyncHandler(async (req, res) => {
    const listing = await listingService.fillListing(req.params.id, req.user.userId);
    res.status(200).json({ success: true, data: listing });
  });

  static getOwnerListings = asyncHandler(async (req, res) => {
    const listings = await listingService.getOwnerListings(req.user.userId);
    res.status(200).json({ success: true, data: listings });
  });

  static getStats = asyncHandler(async (req, res) => {
    const stats = await listingService.getListingStats();
    res.status(200).json({ success: true, data: stats });
  });
}