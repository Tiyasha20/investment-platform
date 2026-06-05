import ROIHistory from '../models/ROIHistory.js';
import User from '../models/User.js';
import { ROI_TYPES } from '../config/constants.js';

function compactUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    totalInvested: user.totalInvested,
    referralCode: user.referralCode
  };
}

export async function getReferralTree(req, res, next) {
  try {
    const [root, level1] = await Promise.all([
      User.findById(req.user._id),
      User.find({ referredBy: req.user._id, isActive: true }).select('name email totalInvested referralCode referredBy')
    ]);

    const level1Ids = level1.map((user) => user._id);
    const level2 = await User.find({ referredBy: { $in: level1Ids }, isActive: true }).select(
      'name email totalInvested referralCode referredBy'
    );
    const level2Ids = level2.map((user) => user._id);
    const level3 = await User.find({ referredBy: { $in: level2Ids }, isActive: true }).select(
      'name email totalInvested referralCode referredBy'
    );

    const level3ByParent = new Map();
    for (const user of level3) {
      const key = user.referredBy.toString();
      level3ByParent.set(key, [...(level3ByParent.get(key) || []), compactUser(user)]);
    }

    const level2ByParent = new Map();
    for (const user of level2) {
      const key = user.referredBy.toString();
      level2ByParent.set(key, [
        ...(level2ByParent.get(key) || []),
        { ...compactUser(user), level3: level3ByParent.get(user._id.toString()) || [] }
      ]);
    }

    const tree = {
      user: compactUser(root),
      level1: level1.map((user) => ({
        ...compactUser(user),
        level2: level2ByParent.get(user._id.toString()) || []
      }))
    };

    res.json({ success: true, tree });
  } catch (error) {
    next(error);
  }
}

export async function getReferralIncome(req, res, next) {
  try {
    const page = Math.max(Number(req.query.page || 1), 1);
    const limit = Math.min(Math.max(Number(req.query.limit || 10), 1), 50);
    const skip = (page - 1) * limit;
    const filter = { user: req.user._id, type: ROI_TYPES.LEVEL_INCOME };

    const [items, total] = await Promise.all([
      ROIHistory.find(filter).populate('investment', 'planName amount').sort({ date: -1 }).skip(skip).limit(limit),
      ROIHistory.countDocuments(filter)
    ]);

    res.json({
      success: true,
      income: items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
}
