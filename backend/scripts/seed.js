import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Investment from '../models/Investment.js';
import JobLog from '../models/JobLog.js';
import Plan from '../models/Plan.js';
import ROIHistory from '../models/ROIHistory.js';
import User from '../models/User.js';
import { USER_ROLES } from '../config/constants.js';
import { addDays, toDateOnly } from '../utils/date.js';

const password = 'Password123!';

async function seed() {
  await connectDB();

  await Promise.all([
    ROIHistory.deleteMany({}),
    Investment.deleteMany({}),
    JobLog.deleteMany({}),
    Plan.deleteMany({}),
    User.deleteMany({})
  ]);

  const plans = await Plan.insertMany([
    {
      name: 'Starter',
      minAmount: 100,
      maxAmount: 999,
      dailyROIPercent: 0.7,
      durationDays: 120,
      totalROIPercent: 84,
      levelIncomePercents: [5, 3, 1],
      isActive: true
    },
    {
      name: 'Growth',
      minAmount: 1000,
      maxAmount: 4999,
      dailyROIPercent: 0.9,
      durationDays: 150,
      totalROIPercent: 135,
      levelIncomePercents: [5, 3, 1],
      isActive: true
    },
    {
      name: 'Premium',
      minAmount: 5000,
      maxAmount: 50000,
      dailyROIPercent: 1.1,
      durationDays: 180,
      totalROIPercent: 198,
      levelIncomePercents: [5, 3, 1],
      isActive: true
    }
  ]);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@example.com',
    password,
    phone: '+10000000000',
    role: USER_ROLES.ADMIN,
    isVerified: true,
    walletBalance: 10000
  });

  const users = [];
  users.push(
    await User.create({
      name: 'Ava Stone',
      email: 'ava@example.com',
      password,
      phone: '+10000000001',
      referredBy: admin._id,
      isVerified: true,
      walletBalance: 1200
    })
  );
  users.push(
    await User.create({
      name: 'Milo Chen',
      email: 'milo@example.com',
      password,
      phone: '+10000000002',
      referredBy: users[0]._id,
      isVerified: true,
      walletBalance: 2600
    })
  );
  users.push(
    await User.create({
      name: 'Nora Wells',
      email: 'nora@example.com',
      password,
      phone: '+10000000003',
      referredBy: users[1]._id,
      isVerified: true,
      walletBalance: 6200
    })
  );
  users.push(
    await User.create({
      name: 'Iris Patel',
      email: 'iris@example.com',
      password,
      phone: '+10000000004',
      referredBy: users[0]._id,
      isVerified: true,
      walletBalance: 1800
    })
  );
  users.push(
    await User.create({
      name: 'Leo Grant',
      email: 'leo@example.com',
      password,
      phone: '+10000000005',
      referredBy: users[3]._id,
      isVerified: true,
      walletBalance: 5200
    })
  );

  const today = toDateOnly();
  const investments = [
    { user: users[0], plan: plans[0], amount: 500 },
    { user: users[1], plan: plans[1], amount: 2000 },
    { user: users[2], plan: plans[2], amount: 6000 },
    { user: users[3], plan: plans[1], amount: 1500 },
    { user: users[4], plan: plans[2], amount: 5200 }
  ];

  for (const item of investments) {
    await Investment.create({
      user: item.user._id,
      amount: item.amount,
      plan: item.plan._id,
      planName: item.plan.name,
      dailyROIPercent: item.plan.dailyROIPercent,
      totalROIPercent: item.plan.totalROIPercent,
      startDate: addDays(today, -10),
      endDate: addDays(today, item.plan.durationDays - 10),
      status: 'active'
    });

    await User.findByIdAndUpdate(item.user._id, {
      $inc: { totalInvested: item.amount, walletBalance: -Math.min(item.user.walletBalance, item.amount) }
    });
  }

  console.log('Seed complete');
  console.log('Admin: admin@example.com / Password123!');
  console.log('Users: ava@example.com, milo@example.com, nora@example.com, iris@example.com, leo@example.com / Password123!');
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
