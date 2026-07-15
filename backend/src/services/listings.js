import { Listing } from '../models/Listing.js';
import { AppError } from '../middlewares/errorHandler.js';
import { logger } from '../utils/logger.js';

export class ListingService {
  async getListings(filters = {}) {
    try {
      const query = {};
      if (filters.location) query.location = { $regex: filters.location, $options: 'i' };
      if (filters.q) {
        query.$or = [
          { title: { $regex: filters.q, $options: 'i' } },
          { description: { $regex: filters.q, $options: 'i' } },
          { location: { $regex: filters.q, $options: 'i' } }
        ];
      }
      if (filters.roomType) query.roomType = filters.roomType;
      if (filters.furnishingStatus) query.furnishingStatus = filters.furnishingStatus;
      if (filters.minRent || filters.maxRent) {
        query.rent = {};
        if (filters.minRent) query.rent.$gte = filters.minRent;
        if (filters.maxRent) query.rent.$lte = filters.maxRent;
      }
      if (filters.status) query.status = filters.status;

      const listings = await Listing.find(query)
        .populate('ownerId', 'name email phone')
        .sort({ createdAt: -1 })
        .limit(filters.limit || 50)
        .skip(filters.skip || 0);

      return listings;
    } catch (error) {
      logger.error('Get listings failed:', error.message);
      throw error;
    }
  }

  async getListingById(listingId) {
    try {
      const listing = await Listing.findById(listingId).populate(
        'ownerId',
        'name email phone bio avatar'
      );

      if (!listing) {
        throw new AppError('Listing not found', 404);
      }

      listing.views += 1;
      await listing.save();

      return listing;
    } catch (error) {
      logger.error('Get listing failed:', error.message);
      throw error;
    }
  }

  async createListing(data, ownerId) {
    try {
      const listing = await Listing.create({
        ...data,
        ownerId,
      });

      return await listing.populate('ownerId', 'name email phone');
    } catch (error) {
      logger.error('Create listing failed:', error.message);
      throw error;
    }
  }

  async updateListing(listingId, ownerId, data) {
    try {
      const listing = await Listing.findById(listingId);

      if (!listing) {
        throw new AppError('Listing not found', 404);
      }

      if (listing.ownerId.toString() !== ownerId) {
        throw new AppError('Unauthorized to update this listing', 403);
      }

      Object.assign(listing, data);
      await listing.save();

      return await listing.populate('ownerId', 'name email phone');
    } catch (error) {
      logger.error('Update listing failed:', error.message);
      throw error;
    }
  }

  async deleteListing(listingId, ownerId) {
    try {
      const listing = await Listing.findById(listingId);

      if (!listing) {
        throw new AppError('Listing not found', 404);
      }

      if (listing.ownerId.toString() !== ownerId) {
        throw new AppError('Unauthorized to delete this listing', 403);
      }

      await Listing.findByIdAndDelete(listingId);
      return { message: 'Listing deleted successfully' };
    } catch (error) {
      logger.error('Delete listing failed:', error.message);
      throw error;
    }
  }

  async getOwnerListings(ownerId) {
    try {
      return await Listing.find({ ownerId })
        .sort({ createdAt: -1 });
    } catch (error) {
      logger.error('Get owner listings failed:', error.message);
      throw error;
    }
  }

  async fillListing(listingId, userId) {
    try {
      const listing = await Listing.findById(listingId);

      if (!listing) {
        throw new AppError('Listing not found', 404);
      }

      if (listing.ownerId.toString() !== userId) {
        throw new AppError('Unauthorized to fill this listing', 403);
      }

      if (listing.status === 'filled') {
        throw new AppError('Listing is already filled', 400);
      }

      listing.status = 'filled';
      await listing.save();

      return await listing.populate('ownerId', 'name email phone');
    } catch (error) {
      logger.error('Fill listing failed:', error.message);
      throw error;
    }
  }

  async getListingStats() {
    try {
      const total = await Listing.countDocuments();
      const available = await Listing.countDocuments({ status: 'available' });
      const filled = await Listing.countDocuments({ status: 'filled' });

      return { total, available, filled };
    } catch (error) {
      logger.error('Get listing stats failed:', error.message);
      throw error;
    }
  }
}
