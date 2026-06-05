import Investment from '../models/Investment.js';
import ROIHistory from '../models/ROIHistory.js';
import User from '../models/User.js';
import { INVESTMENT_STATUS, ROI_TYPES } from '../config/constants.js';
import { percentOf, roundMoney } from './money.js';
import { toDateOnly } from './date.js';

async function creditLevelIncome({ recipient, sourceInvestment, date, level, percentage, amount }) {
  if (!recipient || amount <= 0) return 0;

  const result = await ROIHistory.updateOne(
    {
      user: recipient._id,
      investment: sourceInvestment._id,
      date,
      type: ROI_TYPES.LEVEL_INCOME,
      level
    },
    {
      $setOnInsert: {
        user: recipient._id,
        investment: sourceInvestment._id,
        amount,
        percentage,
        date,
        type: ROI_TYPES.LEVEL_INCOME,
        level
      }
    },
    { upsert: true }
  );

  if (result.upsertedCount !== 1) return 0;

  await User.updateOne(
    { _id: recipient._id },
    {
      $inc: {
        walletBalance: amount,
        totalLevelIncome: amount,
        [`levelIncome.level${level}`]: amount
      }
    }
  );

  return amount;
}

export async function calculateDailyROI(targetDate = new Date()) {
  const date = toDateOnly(targetDate);
  const investments = await Investment.find({
    status: INVESTMENT_STATUS.ACTIVE,
    startDate: { $lte: date },
    $or: [{ lastROIDate: null }, { lastROIDate: { $lt: date } }]
  }).populate({
    path: 'user',
    select: 'name referredBy'
  });

  let processed = 0;
  let totalROIPaid = 0;
  let totalLevelIncomePaid = 0;

  for (const investment of investments) {
    const roiAmount = percentOf(investment.amount, investment.dailyROIPercent);
    if (roiAmount <= 0) continue;

    const roiResult = await ROIHistory.updateOne(
      {
        user: investment.user._id,
        investment: investment._id,
        date,
        type: ROI_TYPES.ROI
      },
      {
        $setOnInsert: {
          user: investment.user._id,
          investment: investment._id,
          amount: roiAmount,
          percentage: investment.dailyROIPercent,
          date,
          type: ROI_TYPES.ROI,
          level: null
        }
      },
      { upsert: true }
    );

    const insertedROI = roiResult.upsertedCount === 1;
    const hasEnded = date >= toDateOnly(investment.endDate);

    const investmentUpdate = {
      lastROIDate: date,
      ...(hasEnded ? { status: INVESTMENT_STATUS.COMPLETED } : {})
    };

    if (insertedROI) {
      processed += 1;
      totalROIPaid = roundMoney(totalROIPaid + roiAmount);

      await Promise.all([
        User.updateOne(
          { _id: investment.user._id },
          {
            $inc: { totalROIEarned: roiAmount, walletBalance: roiAmount },
            $set: { lastROIDate: date }
          }
        ),
        Investment.updateOne(
          { _id: investment._id },
          {
            $inc: { totalROIEarned: roiAmount },
            $set: investmentUpdate
          }
        )
      ]);

      const plan = await investment.populate('plan');
      const levelPercents = plan.plan?.levelIncomePercents || [5, 3, 1];
      let currentUser = await User.findById(investment.user._id).select('referredBy');

      for (let level = 1; level <= 3; level += 1) {
        if (!currentUser?.referredBy) break;
        const referrer = await User.findById(currentUser.referredBy).select('referredBy isActive');
        if (!referrer || !referrer.isActive) break;

        const percentage = levelPercents[level - 1] || 0;
        const levelAmount = percentOf(roiAmount, percentage);
        const credited = await creditLevelIncome({
          recipient: referrer,
          sourceInvestment: investment,
          date,
          level,
          percentage,
          amount: levelAmount
        });

        totalLevelIncomePaid = roundMoney(totalLevelIncomePaid + credited);
        currentUser = referrer;
      }
    } else {
      await Investment.updateOne({ _id: investment._id }, { $set: investmentUpdate });
    }
  }

  return { processed, totalROIPaid, totalLevelIncomePaid };
}

export default calculateDailyROI;
