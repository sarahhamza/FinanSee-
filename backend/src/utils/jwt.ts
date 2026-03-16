import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'sarah123';
const JWT_ACCESS_EXPIRATION = process.env.JWT_ACCESS_EXPIRATION || '24h';
const JWT_REFRESH_EXPIRATION = process.env.JWT_REFRESH_EXPIRATION || '30d';
const JWT_REMEMBER_ME_EXPIRATION = process.env.JWT_REMEMBER_ME_EXPIRATION || JWT_REFRESH_EXPIRATION;

export interface JwtPayload {
  userId: string;
  email: string;
  tenantId?: string;
  role?: string;
}

export const generateAccessToken = (payload: JwtPayload, rememberMe = false): string => {
  const expiresIn = rememberMe ? JWT_REMEMBER_ME_EXPIRATION : JWT_ACCESS_EXPIRATION;

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: expiresIn as string,
  } as any);
};

export const generateRefreshToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_REFRESH_EXPIRATION as string,
  } as any);
};

export const verifyToken = (token: string): JwtPayload => {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

export const generateEmailVerificationToken = (userId: string, email: string): string => {
  return jwt.sign({ userId, email, type: 'email_verification' }, JWT_SECRET, {
    expiresIn: '24h',
  } as any);
};

export const generatePasswordResetToken = (userId: string, email: string): string => {
  return jwt.sign({ userId, email, type: 'password_reset' }, JWT_SECRET, {
    expiresIn: '1h',
  } as any);
};

export const generateInvitationToken = (email: string, tenantId: string, roleId: string): string => {
  return jwt.sign({ email, tenantId, roleId, type: 'invitation' }, JWT_SECRET, {
    expiresIn: '7d',
  } as any);
};
