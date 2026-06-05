export const ACCESS_TOKEN_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
export const REFRESH_TOKEN_EXPIRES_IN = '7d';

export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin'
};

export const INVESTMENT_STATUS = {
  ACTIVE: 'active',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

export const ROI_TYPES = {
  ROI: 'roi',
  LEVEL_INCOME: 'level_income'
};

export const DEFAULT_LEVEL_PERCENTS = [5, 3, 1];
