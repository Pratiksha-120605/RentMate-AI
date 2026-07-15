import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    location: { type: String, required: true },
    rent: { type: Number, required: true },
    availableFrom: { type: Date },
    roomType: {
      type: String,
      enum: ['single', 'shared', 'studio', '1bhk', '2bhk'],
      required: true,
    },
    furnishingStatus: {
      type: String,
      enum: ['unfurnished', 'semi-furnished', 'furnished'],
      default: 'unfurnished',
    },
    photos: [{ type: String }],
    amenities: [String],
    status: {
      type: String,
      enum: ['available', 'filled'],
      default: 'available',
    },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Listing = mongoose.model('Listing', listingSchema);