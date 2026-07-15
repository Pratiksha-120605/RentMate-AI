import mongoose from 'mongoose';

const tenantProfileSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    preferredLocation: { type: String, required: true },
    budgetMin: { type: Number, required: true },
    budgetMax: { type: Number, required: true },
    moveInDate: { type: Date, required: true },
    roomPreference: { type: String, required: true },
  },
  { timestamps: true }
);

export const TenantProfile = mongoose.model('TenantProfile', tenantProfileSchema);
