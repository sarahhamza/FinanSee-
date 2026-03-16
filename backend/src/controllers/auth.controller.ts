import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { logger } from '../utils/logger';

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, firstName, lastName, tenantName } = req.body;

      // Validation
      if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      if (password.length < 8) {
        return res.status(400).json({ error: 'Password must be at least 8 characters' });
      }

      const result = await AuthService.register({
        email,
        password,
        firstName,
        lastName,
        tenantName,
      });

      res.status(201).json(result);
    } catch (error: any) {
      logger.error('Registration error:', error);
      if (error.message === 'Email already registered') {
        return res.status(409).json({ error: error.message });
      }
      return next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, rememberMe } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({ error: 'Missing email or password' });
      }

      const result = await AuthService.login({ email, password, rememberMe: Boolean(rememberMe) });

      res.status(200).json(result);
    } catch (error: any) {
      logger.error('Login error:', error);
      if (
        error.message === 'Invalid credentials' ||
        error.message?.startsWith('Please verify your email before logging in')
      ) {
        return res.status(401).json({ error: error.message });
      }
      return next(error);
    }
  }

  static async verifyEmail(req: Request, res: Response, next: NextFunction) {
    try {
      const { token } = req.params;

      if (!token) {
        return res.status(400).json({ error: 'Missing token' });
      }

      const result = await AuthService.verifyEmail(token);

      res.status(200).json(result);
    } catch (error: any) {
      logger.error('Email verification error:', error);
      if (error.message === 'Invalid or expired verification token') {
        return res.status(400).json({ error: error.message });
      }
      return next(error);
    }
  }

  static async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ error: 'Missing email' });
      }

      const result = await AuthService.forgotPassword(email);

      res.status(200).json(result);
    } catch (error: any) {
      logger.error('Forgot password error:', error);
      return next(error);
    }
  }

  static async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { token, newPassword } = req.body;

      if (!token || !newPassword) {
        return res.status(400).json({ error: 'Missing token or new password' });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({ error: 'Password must be at least 8 characters' });
      }

      const result = await AuthService.resetPassword(token, newPassword);

      res.status(200).json(result);
    } catch (error: any) {
      logger.error('Reset password error:', error);
      if (error.message === 'Invalid or expired reset token') {
        return res.status(400).json({ error: error.message });
      }
      return next(error);
    }
  }

  static async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      const { currentPassword, newPassword } = req.body;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: 'Missing current password or new password' });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({ error: 'Password must be at least 8 characters' });
      }

      const result = await AuthService.changePassword(userId, currentPassword, newPassword);

      res.status(200).json(result);
    } catch (error: any) {
      logger.error('Change password error:', error);
      if (error.message === 'Current password is incorrect' || error.message === 'User not found') {
        return res.status(400).json({ error: error.message });
      }
      return next(error);
    }
  }
}
