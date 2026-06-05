import mongoose from 'mongoose';

const jobLogSchema = new mongoose.Schema(
  {
    jobName: { type: String, required: true, index: true },
    runAt: { type: Date, required: true, index: true },
    runDate: { type: String, required: true, index: true },
    status: { type: String, enum: ['running', 'completed', 'failed', 'skipped'], required: true },
    summary: { type: mongoose.Schema.Types.Mixed, default: null },
    durationMs: { type: Number, default: 0 },
    error: { type: String, default: '' }
  },
  { timestamps: true }
);

jobLogSchema.index({ jobName: 1, runDate: 1, status: 1 });

export default mongoose.model('JobLog', jobLogSchema);
