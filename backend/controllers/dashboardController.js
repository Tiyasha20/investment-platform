import mongoose from 'mongoose';
import User from '../models/User.js';
import { ROI_TYPES } from '../config/constants.js';
import { addDays, toDateOnly } from '../utils/date.js';

export async function getDashboard(req, res, next) {
  try {
    const userId = req.user._id;
    const today = toDateOnly();
    const last30 = addDays(today, -29);
    const last7 = addDays(today, -6);

    const [result] = await User.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(userId) } },
      {
        $lookup: {
          from: 'investments',
          let: { userId: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$user', '$$userId'] } } },
            {
              $group: {
                _id: '$status',
                count: { $sum: 1 },
                amount: { $sum: '$amount' }
              }
            }
          ],
          as: 'investmentStats'
        }
      },
      {
        $lookup: {
          from: 'roihistories',
          let: { userId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$user', '$$userId'] },
                    { $gte: ['$date', last30] }
                  ]
                }
              }
            },
            {
              $group: {
                _id: { date: '$date', type: '$type', level: '$level' },
                amount: { $sum: '$amount' }
              }
            },
            { $sort: { '_id.date': 1 } }
          ],
          as: 'roiSeries'
        }
      },
      {
        $lookup: {
          from: 'roihistories',
          let: { userId: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$user', '$$userId'] } } },
            { $sort: { date: -1, createdAt: -1 } },
            { $limit: 10 },
            {
              $project: {
                amount: 1,
                percentage: 1,
                date: 1,
                type: 1,
                level: 1,
                createdAt: 1
              }
            }
          ],
          as: 'recentTransactions'
        }
      },
      {
        $graphLookup: {
          from: 'users',
          startWith: '$_id',
          connectFromField: '_id',
          connectToField: 'referredBy',
          as: 'referrals',
          maxDepth: 2,
          depthField: 'depth',
          restrictSearchWithMatch: { isActive: true }
        }
      },
      {
        $project: {
          totalInvested: 1,
          totalROIEarned: 1,
          totalLevelIncome: 1,
          walletBalance: 1,
          levelIncome: 1,
          investmentStats: 1,
          roiSeries: 1,
          recentTransactions: 1,
          referralCount: {
            level1: {
              $size: {
                $filter: { input: '$referrals', cond: { $eq: ['$$this.depth', 0] } }
              }
            },
            level2: {
              $size: {
                $filter: { input: '$referrals', cond: { $eq: ['$$this.depth', 1] } }
              }
            },
            level3: {
              $size: {
                $filter: { input: '$referrals', cond: { $eq: ['$$this.depth', 2] } }
              }
            }
          }
        }
      }
    ]);

    const investmentStats = result?.investmentStats || [];
    const active = investmentStats.find((item) => item._id === 'active');
    const roiSeries = result?.roiSeries || [];
    const recentROI = roiSeries.filter((row) => row._id.type === ROI_TYPES.ROI && row._id.date >= last7);
    const dailyROI = recentROI.at(-1)?.amount || 0;

    res.json({
      success: true,
      dashboard: {
        totalInvested: result?.totalInvested || 0,
        totalROIEarned: result?.totalROIEarned || 0,
        totalLevelIncome: result?.totalLevelIncome || 0,
        walletBalance: result?.walletBalance || 0,
        activeInvestments: active?.count || 0,
        dailyROI,
        recentROI: recentROI.map((row) => ({ date: row._id.date, amount: row.amount })),
        roiSeries30: roiSeries,
        levelIncomeSummary: {
          level1: result?.levelIncome?.level1 || 0,
          level2: result?.levelIncome?.level2 || 0,
          level3: result?.levelIncome?.level3 || 0
        },
        referralCount: result?.referralCount || { level1: 0, level2: 0, level3: 0 },
        recentTransactions: result?.recentTransactions || []
      }
    });
  } catch (error) {
    next(error);
  }
}
