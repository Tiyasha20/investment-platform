import User from '../models/User.js';
import { issueTokenPair, verifyRefreshToken } from '../utils/tokens.js';

function publicUser(user) {
  const obj = user.toObject ? user.toObject() : user;
  delete obj.password;
  return obj;
}

export async function register(req, res, next) {
  try {
    const { name, email, password, phone = '', referralCode } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });

    if (existing) {
      return res.status(409).json({ success: false, message: 'Email is already registered' });
    }

    let referrer = null;
    if (referralCode) {
      referrer = await User.findOne({ referralCode: referralCode.trim().toUpperCase(), isActive: true });
      if (!referrer) {
        return res.status(400).json({ success: false, message: 'Referral code is invalid' });
      }
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      referredBy: referrer?._id || null
    });

    res.status(201).json({
      success: true,
      user: publicUser(user),
      tokens: issueTokenPair(user)
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is inactive' });
    }

    res.json({
      success: true,
      user: publicUser(user),
      tokens: issueTokenPair(user)
    });
  } catch (error) {
    next(error);
  }
}

export async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    const payload = verifyRefreshToken(refreshToken);
    const user = await User.findById(payload.sub);

    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }

    res.json({
      success: true,
      tokens: issueTokenPair(user)
    });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid refresh token' });
  }
}

export async function me(req, res) {
  res.json({ success: true, user: publicUser(req.user) });
}
