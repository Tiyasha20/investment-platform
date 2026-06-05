import mongoose from 'mongoose';
import { ROI_TYPES } from '../config/constants.js';

const roiHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    investment: { type: mongoose.Schema.Types.ObjectId, ref: 'Investment', default: null, index: true },
    amount: { type: Number, required: true, min: 0 },
    percentage: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true, index: true },
    type: { type: String, enum: Object.values(ROI_TYPES), required: true, index: true },
    level: { type: Number, enum: [1, 2, 3, null], default: null }
  },
  { timestamps: true }
);

roiHistorySchema.index({ user: 1, date: 1, type: 1 });
roiHistorySchema.index(
  { investment: 1, date: 1, type: 1 },
  { unique: true, partialFilterExpression: { type: ROI_TYPES.ROI, investment: { $type: 'objectId' } } }
);
roiHistorySchema.index(
  { user: 1, investment: 1, date: 1, type: 1, level: 1 },
  { unique: true, partialFilterExpression: { type: ROI_TYPES.LEVEL_INCOME, investment: { $type: 'objectId' } } }
);

export default mongoose.model('ROIHistory', roiHistorySchema);
