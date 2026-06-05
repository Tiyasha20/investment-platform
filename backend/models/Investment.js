import mongoose from 'mongoose';
import { INVESTMENT_STATUS } from '../config/constants.js';

const investmentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
    planName: { type: String, required: true },
    dailyROIPercent: { type: Number, required: true, min: 0 },
    totalROIPercent: { type: Number, required: true, min: 0 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: {
      type: String,
      enum: Object.values(INVESTMENT_STATUS),
      default: INVESTMENT_STATUS.ACTIVE,
      index: true
    },
    totalROIEarned: { type: Number, default: 0, min: 0 },
    lastROIDate: { type: Date, default: null }
  },
  { timestamps: true }
);

investmentSchema.index({ user: 1, status: 1 });

export default mongoose.model('Investment', investmentSchema);
