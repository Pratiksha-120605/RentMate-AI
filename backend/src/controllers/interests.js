import { asyncHandler, AppError } from '../middlewares/errorHandler.js';
import { InterestService } from '../services/interests.js';
import { logger } from '../utils/logger.js';

const interestService = new InterestService();

export class InterestController {
  static expressInterest = asyncHandler(async (req, res) => {
    const { listingId, message } = req.body;

    if (!listingId) {
      throw new AppError('Listing ID is required', 400);
    }

    // TODO: Get ownerId from listing
    const interest = await interestService.expressInterest(
      listingId,
      req.user.userId,
      req.body.ownerId,
      message
    );

    res.status(201).json({ success: true, data: interest });
  });

  static updateInterestStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;

    if (!status || !['accepted', 'rejected'].includes(status)) {
      throw new AppError('Valid status (accepted/rejected) is required', 400);
    }

    const interest = await interestService.updateInterestStatus(
      req.params.id,
      status,
      req.user.userId
    );

    res.status(200).json({ success: true, data: interest });
  });

  static getInterestsForOwner = asyncHandler(async (req, res) => {
    const interests = await interestService.getInterestsForOwner(req.user.userId);
    res.status(200).json({ success: true, data: interests });
  });

  static getInterestsForTenant = asyncHandler(async (req, res) => {
    const interests = await interestService.getInterestsForTenant(req.user.userId);
    res.status(200).json({ success: true, data: interests });
  });

  static getStats = asyncHandler(async (req, res) => {
    const stats = await interestService.getInterestStats();
    res.status(200).json({ success: true, data: stats });
  });
}
