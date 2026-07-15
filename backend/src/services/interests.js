import { Interest } from '../models/Interest.js';
import { Listing } from '../models/Listing.js';
import { AppError } from '../middlewares/errorHandler.js';
import { logger } from '../utils/logger.js';
import { emailService } from './email.js';
import { ChatService } from './chat.js';
import { NotificationService } from './notifications.js';
import mongoose from 'mongoose';

const chatService = new ChatService();
const notificationService = new NotificationService();

const HICH_MATCH_THRESHOLD = 80;

/**
 * Look up a tenant↔listing compatibility score if the Compatibility
 * model is registered (it may not exist in every deployment).
 * Returns null when unavailable so callers can skip the email safely.
 */
async function getCompatibilityScore(tenantId, listingId) {
  const Compatibility = mongoose.models.Compatibility;
  if (!Compatibility) return null;
  const record = await Compatibility.findOne({ tenantId, listingId }).lean();
  return record ? record.score : null;
}

export class InterestService {
  async expressInterest(listingId, tenantId, ownerId, message = '') {
    try {
      const listing = await Listing.findById(listingId);
      if (!listing) {
        throw new AppError('Listing not found', 404);
      }

      const existingInterest = await Interest.findOne({ listingId, tenantId });
      if (existingInterest) {
        throw new AppError('You have already expressed interest in this listing', 400);
      }

      const interest = await Interest.create({
        listingId,
        tenantId,
        ownerId,
        message,
        status: 'pending',
      });

      const populated = await interest.populate([
        { path: 'listingId', select: 'title location rent' },
        { path: 'tenantId', select: 'name email avatar' },
        { path: 'ownerId', select: 'name email' },
      ]);

      // Event 1: notify owner when score > 80 AND interest expressed.
      const score = await getCompatibilityScore(tenantId, listingId);
      if (score !== null && score > HICH_MATCH_THRESHOLD && populated.ownerId?.email) {
        emailService.notifyOwnerHighMatchInterest({
          ownerEmail: populated.ownerId.email,
          ownerName: populated.ownerId.name,
          tenantName: populated.tenantId?.name,
          listingTitle: populated.listingId?.title,
          score,
        }).catch(() => {});
      }

      // Create notification for owner
      await notificationService.createNotification(
        ownerId,
        'HIGH_MATCH_INTEREST',
        'New interest expressed',
        `${populated.tenantId?.name || 'A tenant'} has expressed interest in your listing "${populated.listingId?.title}".`,
        interest._id
      ).catch((err) => logger.error('Notification creation failed:', err.message));

      return populated;
    } catch (error) {
      logger.error('Express interest failed:', error.message);
      throw error;
    }
  }

  async updateInterestStatus(interestId, status, ownerId) {
    try {
      const interest = await Interest.findById(interestId);

      if (!interest) {
        throw new AppError('Interest not found', 404);
      }

      if (interest.ownerId.toString() !== ownerId) {
        throw new AppError('Unauthorized to update this interest', 403);
      }

      interest.status = status;
      await interest.save();

      const populated = await interest.populate([
        { path: 'listingId', select: 'title' },
        { path: 'tenantId', select: 'name email' },
        { path: 'ownerId', select: 'name' },
      ]);

      // Events 2 & 3: notify tenant on accept / reject.
      if (status === 'accepted' && populated.tenantId?.email) {
        emailService.notifyTenantInterestAccepted({
          tenantEmail: populated.tenantId.email,
          tenantName: populated.tenantId.name,
          ownerName: populated.ownerId?.name,
          listingTitle: populated.listingId?.title,
        }).catch(() => {});

        await notificationService.createNotification(
          populated.tenantId._id,
          'INTEREST_ACCEPTED',
          'Interest accepted',
          `${populated.ownerId?.name || 'Owner'} accepted your interest in "${populated.listingId?.title}".`,
          interest._id
        ).catch((err) => logger.error('Notification creation failed:', err.message));

        // Business rule: a chat is created only AFTER acceptance.
        const chat = await chatService.createChatAfterAcceptance(
          populated.tenantId._id,
          populated.ownerId._id
        );
        interest.chatId = chat._id;
        await interest.save();
      } else if (status === 'rejected' && populated.tenantId?.email) {
        emailService.notifyTenantInterestDeclined({
          tenantEmail: populated.tenantId.email,
          tenantName: populated.tenantId.name,
          ownerName: populated.ownerId?.name,
          listingTitle: populated.listingId?.title,
        }).catch(() => {});

        await notificationService.createNotification(
          populated.tenantId._id,
          'INTEREST_DECLINED',
          'Interest declined',
          `${populated.ownerId?.name || 'Owner'} declined your interest in "${populated.listingId?.title}".`,
          interest._id
        ).catch((err) => logger.error('Notification creation failed:', err.message));
      }

      return populated;
    } catch (error) {
      logger.error('Update interest status failed:', error.message);
      throw error;
    }
  }

  async getInterestsForOwner(ownerId) {
    try {
      return await Interest.find({ ownerId })
        .populate('listingId', 'title location rent')
        .populate('tenantId', 'name email avatar')
        .sort({ createdAt: -1 });
    } catch (error) {
      logger.error('Get owner interests failed:', error.message);
      throw error;
    }
  }

  async getInterestsForTenant(tenantId) {
    try {
      return await Interest.find({ tenantId })
        .populate('listingId', 'title location rent images')
        .populate('ownerId', 'name email avatar')
        .sort({ createdAt: -1 });
    } catch (error) {
      logger.error('Get tenant interests failed:', error.message);
      throw error;
    }
  }

  async getInterestStats() {
    try {
      const total = await Interest.countDocuments();
      const pending = await Interest.countDocuments({ status: 'pending' });
      const accepted = await Interest.countDocuments({ status: 'accepted' });
      const rejected = await Interest.countDocuments({ status: 'rejected' });

      return { total, pending, accepted, rejected };
    } catch (error) {
      logger.error('Get interest stats failed:', error.message);
      throw error;
    }
  }
}
