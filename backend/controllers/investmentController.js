import mongoose from 'mongoose';
import Investment from '../models/Investment.js';
import Plan from '../models/Plan.js';
import ROIHistory from '../models/ROIHistory.js';
import User from '../models/User.js';
import { INVESTMENT_STATUS } from '../config/constants.js';
import { addDays, toDateOnly } from '../utils/date.js';
import { roundMoney } from '../utils/money.js';

export async function listPlans(req, res, next) {
  try {
    const plans = await Plan.find({ isActive: true }).sort({ minAmount: 1 });
    res.json({ success: true, plans });
  } catch (error) {
    next(error);
  }
}

export async function createInvestment(req, res, next) {
  try {
    const { planId, amount } = req.body;
    const roundedAmount = roundMoney(amount);
    const plan = await Plan.findOne({ _id: planId, isActive: true });

    if (!plan) {
      return res.status(404).json({ success: false, message: 'Plan not found' });
    }

    if (roundedAmount < plan.minAmount || roundedAmount > plan.maxAmount) {
      return res.status(400).json({
        success: false,
        message: `Amount must be between ${plan.minAmount} and ${plan.maxAmount}`
      });
    }

    const startDate = toDateOnly();
    const investment = await Investment.create({
      user: req.user._id,
      amount: roundedAmount,
      plan: plan._id,
      planName: plan.name,
      dailyROIPercent: plan.dailyROIPercent,
      totalROIPercent: plan.totalROIPercent,
      startDate,
      endDate: addDays(startDate, plan.durationDays),
      status: INVESTMENT_STATUS.ACTIVE
    });

    const walletDeduction = req.user.walletBalance >= roundedAmount ? roundedAmount : 0;
    await User.findByIdAndUpdate(req.user._id, {
      $inc: {
        totalInvested: roundedAmount,
        walletBalance: -walletDeduction
      }
    });

    res.status(201).json({ success: true, investment, fundingSource: walletDeduction > 0 ? 'wallet' : 'deposit' });
  } catch (error) {
    next(error);
  }
}

export async function listInvestments(req, res, next) {
  try {
    const page = Math.max(Number(req.query.page || 1), 1);
    const limit = Math.min(Math.max(Number(req.query.limit || 10), 1), 50);
    const skip = (page - 1) * limit;
    const filter = { user: req.user._id };

    const [items, total] = await Promise.all([
      Investment.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Investment.countDocuments(filter)
    ]);

    res.json({
      success: true,
      investments: items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
}

export async function getInvestment(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid investment id' });
    }

    const investment = await Investment.findOne({ _id: req.params.id, user: req.user._id });
    if (!investment) {
      return res.status(404).json({ success: false, message: 'Investment not found' });
    }

    const roiHistory = await ROIHistory.find({ investment: investment._id, user: req.user._id })
      .sort({ date: -1 })
      .limit(100);

    res.json({ success: true, investment, roiHistory });
  } catch (error) {
    next(error);
  }
}
