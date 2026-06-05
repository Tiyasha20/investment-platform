import cron from 'node-cron';
import JobLog from '../models/JobLog.js';
import calculateDailyROI from '../utils/roiEngine.js';
import { dateKey, toDateOnly } from '../utils/date.js';

const JOB_NAME = 'daily-roi';

async function sendAlert(message) {
  console.error(message);

  if (!process.env.ADMIN_WEBHOOK_URL) return;

  try {
    await fetch(process.env.ADMIN_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: message })
    });
  } catch (error) {
    console.error(`Webhook alert failed: ${error.message}`);
  }
}

export async function runROIJob(targetDate = new Date(), { force = false } = {}) {
  const started = Date.now();
  const runDate = dateKey(targetDate);
  const date = toDateOnly(targetDate);

  const completed = await JobLog.findOne({ jobName: JOB_NAME, runDate, status: 'completed' });
  if (completed && !force) {
    console.warn(`ROI job skipped for ${runDate}; completed run already exists`);
    await JobLog.create({
      jobName: JOB_NAME,
      runAt: new Date(),
      runDate,
      status: 'skipped',
      summary: { reason: 'completed_run_exists' },
      durationMs: Date.now() - started
    });
    return { skipped: true, reason: 'completed_run_exists' };
  }

  const log = await JobLog.create({
    jobName: JOB_NAME,
    runAt: new Date(),
    runDate,
    status: 'running'
  });

  try {
    const summary = await calculateDailyROI(date);
    log.status = 'completed';
    log.summary = summary;
    log.durationMs = Date.now() - started;
    await log.save();
    console.log(`ROI job completed for ${runDate}:`, summary);
    return summary;
  } catch (error) {
    log.status = 'failed';
    log.error = error.message;
    log.durationMs = Date.now() - started;
    await log.save();
    await sendAlert(`ROI job failed for ${runDate}: ${error.message}`);
    throw error;
  }
}

export function startROIScheduler() {
  cron.schedule(
    '0 0 * * *',
    () => {
      runROIJob(new Date()).catch((error) => {
        console.error(`Scheduled ROI job crashed: ${error.message}`);
      });
    },
    { timezone: 'UTC' }
  );
}
