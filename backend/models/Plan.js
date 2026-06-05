import mongoose from 'mongoose';
import { DEFAULT_LEVEL_PERCENTS } from '../config/constants.js';
import { roundMoney } from '../utils/money.js';

const planSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    minAmount: { type: Number, required: true, min: 0 },
    maxAmount: { type: Number, required: true, min: 0 },
    dailyROIPercent: { type: Number, required: true, min: 0 },
    durationDays: { type: Number, required: true, min: 1 },
    totalROIPercent: { type: Number, default: 0 },
    levelIncomePercents: {
      type: [Number],
      default: DEFAULT_LEVEL_PERCENTS,
      validate: {
        validator(value) {
          return value.length === 3;
        },
        message: 'Exactly three level income percentages are required'
      }
    },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

planSchema.pre('save', function computeTotalROI(next) {
  this.totalROIPercent = roundMoney(this.dailyROIPercent * this.durationDays);
  next();
});

export default mongoose.model('Plan', planSchema);
