import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { generateReferralCode } from '../utils/referral.js';
import { USER_ROLES } from '../config/constants.js';

const levelIncomeSchema = new mongoose.Schema(
  {
    level1: { type: Number, default: 0, min: 0 },
    level2: { type: Number, default: 0, min: 0 },
    level3: { type: Number, default: 0, min: 0 }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    phone: { type: String, trim: true, default: '' },
    referralCode: {
      type: String,
      unique: true,
      index: true,
      default: generateReferralCode
    },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    walletBalance: { type: Number, default: 0, min: 0 },
    totalInvested: { type: Number, default: 0, min: 0 },
    totalROIEarned: { type: Number, default: 0, min: 0 },
    totalLevelIncome: { type: Number, default: 0, min: 0 },
    levelIncome: { type: levelIncomeSchema, default: () => ({}) },
    isActive: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },
    role: { type: String, enum: Object.values(USER_ROLES), default: USER_ROLES.USER },
    lastROIDate: { type: Date, default: null }
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export default mongoose.model('User', userSchema);
