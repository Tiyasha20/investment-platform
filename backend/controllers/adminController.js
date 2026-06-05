import { runROIJob } from '../jobs/roiScheduler.js';

export async function runROI(req, res, next) {
  try {
    const { date, force = false } = req.body;
    const targetDate = date ? new Date(date) : new Date();

    if (Number.isNaN(targetDate.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid date' });
    }

    const summary = await runROIJob(targetDate, { force: Boolean(force) });
    res.json({ success: true, summary });
  } catch (error) {
    next(error);
  }
}
