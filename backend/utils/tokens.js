import jwt from 'jsonwebtoken';
import { ACCESS_TOKEN_EXPIRES_IN, REFRESH_TOKEN_EXPIRES_IN } from '../config/constants.js';

function requireSecret(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required`);
  }
  return value;
}

export function signAccessToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    requireSecret('JWT_SECRET'),
    { expiresIn: ACCESS_TOKEN_EXPIRES_IN }
  );
}

export function signRefreshToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), tokenType: 'refresh' },
    requireSecret('JWT_REFRESH_SECRET'),
    { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
  );
}

export function issueTokenPair(user) {
  return {
    accessToken: signAccessToken(user),
    refreshToken: signRefreshToken(user)
  };
}

export function verifyRefreshToken(token) {
  const payload = jwt.verify(token, requireSecret('JWT_REFRESH_SECRET'));
  if (payload.tokenType !== 'refresh') {
    throw new Error('Invalid refresh token');
  }
  return payload;
}
