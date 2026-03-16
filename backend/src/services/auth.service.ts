import { User } from '../models/user.model';
import { UserTenant } from '../models/user-tenant.model';
import { Tenant } from '../models/tenant.model';
import { Role } from '../models/role.model';
import { generateAccessToken, generateRefreshToken, generateEmailVerificationToken, generatePasswordResetToken } from '../utils/jwt';
import { EmailService } from './email.service';
import { logger } from '../utils/logger';

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  tenantName?: string;
}

export interface LoginData {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export class AuthService {
  static async register(data: RegisterData) {
    const { email, password, firstName, lastName, tenantName } = data;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Hash password
    const passwordHash = await User.hashPassword(password);
    logger.debug(`Password hashed for ${email}: ${!!passwordHash}`);

    // Generate email verification token
    const verificationToken = generateEmailVerificationToken('temp', email);

    // Create user
    const user = await User.create({
      email,
      passwordHash,
      firstName,
      lastName,
      emailVerified: false,
      emailVerificationToken: verificationToken,
    });

    // If tenantName is provided, create a tenant and assign user as Business Owner
    if (tenantName) {
      const slug = tenantName.toLowerCase().replace(/[^a-z0-9]/g, '-');
      
      const tenant = await Tenant.create({
        name: tenantName,
        slug: `${slug}-${user.id.substring(0, 8)}`,
      });

      // Get or create Business Owner role
      let ownerRole = await Role.findOne({ where: { name: 'Business Owner' } });
      if (!ownerRole) {
        ownerRole = await Role.create({
          name: 'Business Owner',
          description: 'Propriétaire de l\'entreprise avec tous les droits',
          permissions: {
            manage_tenant: true,
            manage_users: true,
            manage_roles: true,
            view_all: true,
            edit_all: true,
          },
        });
      }

      // Link user to tenant with role
      await UserTenant.create({
        userId: user.id,
        tenantId: tenant.id,
        roleId: ownerRole.id,
      });
    }

    // Send verification email
    try {
      await EmailService.sendVerificationEmail(email, verificationToken, firstName);
      logger.info(`Verification email sent to ${email}`);
    } catch (error: any) {
      logger.error(`Failed to send verification email to ${email}:`, error.message);
      // Continue with registration even if email fails
    }

    logger.info(`User registered: ${email}`);

    return {
      message: 'Registration successful. Please check your email to verify your account.',
      userId: user.id,
    };
  }

  static async login(data: LoginData) {
    const { email, password, rememberMe = false } = data;

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Debug logging
    logger.debug(`Login attempt for user ${email}`);
    logger.debug(`User has passwordHash: ${!!user.passwordHash}`);
    logger.debug(`Password provided: ${!!password}`);

    // Check if passwordHash exists
    if (!user.passwordHash) {
      logger.error(`User ${email} has no password hash in database`);
      throw new Error('User account is not properly configured. Please contact support.');
    }

    // Check password
    const isPasswordValid = await user.checkPassword(password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // In development we allow login without email verification to simplify local testing.
    if (!user.emailVerified && process.env.NODE_ENV !== 'development') {
      throw new Error('Please verify your email before logging in. Check your inbox for the verification link.');
    }

    // Get user's tenants and roles
    const userTenants = await UserTenant.findAll({
      where: { userId: user.id },
      include: [
        { model: Tenant, as: 'tenant' },
        { model: Role, as: 'role' },
      ],
    });

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
    }, rememberMe);

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
    });

    logger.info(`User logged in: ${email}`);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      tenants: userTenants
        .filter(ut => ut.tenant && ut.role)
        .map(ut => ({
          tenantId: ut.tenant!.id,
          tenantName: ut.tenant!.name,
          tenantSlug: ut.tenant!.slug,
          roleId: ut.role!.id,
          roleName: ut.role!.name,
        })),
    };
  }

  static async verifyEmail(token: string) {
    try {
      const payload: any = require('jsonwebtoken').verify(
        token,
        process.env.JWT_SECRET || 'sarah123'
      );

      if (payload.type !== 'email_verification') {
        throw new Error('Invalid token type');
      }

      const user = await User.findOne({ where: { email: payload.email } });
      if (!user) {
        throw new Error('User not found');
      }

      if (user.emailVerified) {
        return { message: 'Email already verified' };
      }

      user.emailVerified = true;
      user.emailVerificationToken = undefined;
      await user.save();

      logger.info(`Email verified: ${user.email}`);

      return { message: 'Email verified successfully' };
    } catch (error) {
      logger.error('Email verification error:', error);
      throw new Error('Invalid or expired verification token');
    }
  }

  static async forgotPassword(email: string) {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      // Don't reveal if email exists
      return { message: 'If your email is registered, you will receive a password reset link' };
    }

    const resetToken = generatePasswordResetToken(user.id, user.email);
    const resetExpires = new Date();
    resetExpires.setHours(resetExpires.getHours() + 1); // Token expires in 1 hour
    
    // Save reset token and expiry to database
    user.passwordResetToken = resetToken;
    user.passwordResetExpires = resetExpires;
    await user.save();
    
    try {
      await EmailService.sendPasswordResetEmail(email, resetToken, user.firstName);
      logger.info(`Password reset email sent: ${email}`);
    } catch (error: any) {
      logger.error(`Failed to send password reset email to ${email}:`, error.message);
      throw new Error('Failed to send password reset email. Please try again later.');
    }

    return { message: 'If your email is registered, you will receive a password reset link' };
  }

  static async resetPassword(token: string, newPassword: string) {
    try {
      const payload: any = require('jsonwebtoken').verify(
        token,
        process.env.JWT_SECRET || 'sarah123'
      );

      if (payload.type !== 'password_reset') {
        throw new Error('Invalid token type');
      }

      const user = await User.findByPk(payload.userId);
      if (!user) {
        throw new Error('User not found');
      }
      
      // Check if token matches and hasn't expired
      if (user.passwordResetToken !== token) {
        throw new Error('Invalid token');
      }
      
      if (user.passwordResetExpires && user.passwordResetExpires < new Date()) {
        throw new Error('Token has expired');
      }

      const passwordHash = await User.hashPassword(newPassword);
      user.passwordHash = passwordHash;
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save();

      logger.info(`Password reset successfully: ${user.email}`);

      return { message: 'Password reset successfully. You can now login with your new password.' };
    } catch (error: any) {
      logger.error('Password reset error:', error);
      throw new Error('Invalid or expired reset token');
    }
  }

  static async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Verify current password
    const isPasswordValid = await user.checkPassword(currentPassword);
    if (!isPasswordValid) {
      throw new Error('Current password is incorrect');
    }

    // Hash and save new password
    const passwordHash = await User.hashPassword(newPassword);
    user.passwordHash = passwordHash;
    await user.save();

    logger.info(`Password changed successfully for user: ${user.email}`);

    return { message: 'Password changed successfully' };
  }
}
