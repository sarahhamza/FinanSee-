import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';

export class EmailService {
  static async sendVerificationEmail(email: string, token: string, firstName: string): Promise<void> {
    const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
    const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587');
    const SMTP_USER = process.env.SMTP_USER || '';
    const SMTP_PASSWORD = process.env.SMTP_PASSWORD || '';
    const EMAIL_FROM = process.env.EMAIL_FROM || 'noreply@finansee.com';
    const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4200';

    const verificationUrl = `${FRONTEND_URL}/verify-email?token=${token}`;
    
    const mailOptions = {
      from: EMAIL_FROM,
      to: email,
      subject: 'Vérifiez votre adresse email - FinanSee',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #667eea;">Bienvenue sur FinanSee, ${firstName}!</h1>
          <p>Merci de vous être inscrit. Veuillez vérifier votre adresse email en cliquant sur le lien ci-dessous:</p>
          <a href="${verificationUrl}" style="display: inline-block; padding: 12px 24px; background-color: #667eea; color: white; text-decoration: none; border-radius: 4px; margin: 16px 0;">
            Vérifier mon email
          </a>
          <p>Ce lien expirera dans 24 heures.</p>
          <p>Si vous n'avez pas créé de compte, vous pouvez ignorer cet email.</p>
          <hr style="margin: 24px 0; border: none; border-top: 1px solid #e0e0e0;">
          <p style="color: #666; font-size: 12px;">FinanSee - Plateforme SaaS de Gestion d'Entreprise avec IA</p>
        </div>
      `,
    };

    try {
      // Check if email is configured
      if (!SMTP_USER || !SMTP_PASSWORD) {
        logger.error('SMTP credentials not configured. Please set SMTP_USER and SMTP_PASSWORD in .env file');
        throw new Error('Email service not configured');
      }

      const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_PORT === 465,
        auth: {
          user: SMTP_USER,
          pass: SMTP_PASSWORD,
        },
      });
      
      await transporter.sendMail(mailOptions);
      logger.info(`Verification email sent to ${email}`);
    } catch (error: any) {
      logger.error('Error sending verification email:', error);
      logger.error('SMTP Configuration:', { host: SMTP_HOST, port: SMTP_PORT, user: SMTP_USER, secure: SMTP_PORT === 465 });
      throw new Error(`Failed to send verification email: ${error.message}`);
    }
  }

  static async sendPasswordResetEmail(email: string, token: string, firstName: string): Promise<void> {
    const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
    const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587');
    const SMTP_USER = process.env.SMTP_USER || '';
    const SMTP_PASSWORD = process.env.SMTP_PASSWORD || '';
    const EMAIL_FROM = process.env.EMAIL_FROM || 'noreply@finansee.com';
    const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4200';

    const resetUrl = `${FRONTEND_URL}/reset-password?token=${token}`;
    
    const mailOptions = {
      from: EMAIL_FROM,
      to: email,
      subject: 'Réinitialisation de votre mot de passe - FinanSee',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #667eea;">Réinitialisation de mot de passe</h1>
          <p>Bonjour ${firstName},</p>
          <p>Vous avez demandé à réinitialiser votre mot de passe. Cliquez sur le lien ci-dessous pour continuer:</p>
          <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #667eea; color: white; text-decoration: none; border-radius: 4px; margin: 16px 0;">
            Réinitialiser mon mot de passe
          </a>
          <p>Ce lien expirera dans 1 heure.</p>
          <p>Si vous n'avez pas demandé cette réinitialisation, vous pouvez ignorer cet email.</p>
          <hr style="margin: 24px 0; border: none; border-top: 1px solid #e0e0e0;">
          <p style="color: #666; font-size: 12px;">FinanSee - Plateforme SaaS de Gestion d'Entreprise avec IA</p>
        </div>
      `,
    };

    try {
      // Check if email is configured
      if (!SMTP_USER || !SMTP_PASSWORD) {
        logger.error('SMTP credentials not configured. Please set SMTP_USER and SMTP_PASSWORD in .env file');
        throw new Error('Email service not configured');
      }

      const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_PORT === 465,
        auth: {
          user: SMTP_USER,
          pass: SMTP_PASSWORD,
        },
      });
      
      await transporter.sendMail(mailOptions);
      logger.info(`Password reset email sent to ${email}`);
    } catch (error: any) {
      logger.error('Error sending password reset email:', error);
      logger.error('SMTP Configuration:', { host: SMTP_HOST, port: SMTP_PORT, user: SMTP_USER, secure: SMTP_PORT === 465 });
      throw new Error(`Failed to send password reset email: ${error.message}`);
    }
  }

  static async sendInvitationEmail(
    email: string,
    token: string,
    inviterName: string,
    tenantName: string,
    roleName: string
  ): Promise<void> {
    const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
    const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587');
    const SMTP_USER = process.env.SMTP_USER || '';
    const SMTP_PASSWORD = process.env.SMTP_PASSWORD || '';
    const EMAIL_FROM = process.env.EMAIL_FROM || 'noreply@finansee.com';
    const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4200';

    const invitationUrl = `${FRONTEND_URL}/invitation/accept?token=${token}`;
    
    const mailOptions = {
      from: EMAIL_FROM,
      to: email,
      subject: `Invitation à rejoindre ${tenantName} sur FinanSee`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #667eea;">Vous avez été invité!</h1>
          <p>${inviterName} vous invite à rejoindre <strong>${tenantName}</strong> sur FinanSee.</p>
          <p>Vous serez ajouté avec le rôle: <strong>${roleName}</strong></p>
          <a href="${invitationUrl}" style="display: inline-block; padding: 12px 24px; background-color: #667eea; color: white; text-decoration: none; border-radius: 4px; margin: 16px 0;">
            Accepter l'invitation
          </a>
          <p>Ce lien expirera dans 7 jours.</p>
          <p>Si vous ne connaissez pas ${inviterName}, vous pouvez ignorer cet email.</p>
          <hr style="margin: 24px 0; border: none; border-top: 1px solid #e0e0e0;">
          <p style="color: #666; font-size: 12px;">FinanSee - Plateforme SaaS de Gestion d'Entreprise avec IA</p>
        </div>
      `,
    };

    try {
      // Check if email is configured
      if (!SMTP_USER || !SMTP_PASSWORD) {
        logger.warn('Email service not configured. Skipping invitation email send.');
        return;
      }

      const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_PORT === 465,
        auth: {
          user: SMTP_USER,
          pass: SMTP_PASSWORD,
        },
      });

      await transporter.sendMail(mailOptions);
      logger.info(`Invitation email sent to ${email}`);
    } catch (error) {
      logger.error('Error sending invitation email:', error);
      throw new Error('Failed to send invitation email');
    }
  }

  static async sendJoinRequestNotification(data: {
    ownerEmail: string;
    ownerName: string;
    requesterName: string;
    requesterEmail: string;
    tenantName: string;
    roleName: string;
    message: string;
  }): Promise<void> {
    const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
    const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587');
    const SMTP_USER = process.env.SMTP_USER || '';
    const SMTP_PASSWORD = process.env.SMTP_PASSWORD || '';
    const EMAIL_FROM = process.env.EMAIL_FROM || 'noreply@finansee.com';
    const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4200';

    const dashboardUrl = `${FRONTEND_URL}/dashboard/pending-requests`;
    
    const mailOptions = {
      from: EMAIL_FROM,
      to: data.ownerEmail,
      subject: `Nouvelle demande de rattachement - ${data.tenantName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #667eea;">🔔 Nouvelle demande de rattachement</h1>
          <p>Bonjour ${data.ownerName},</p>
          <p><strong>${data.requesterName}</strong> (${data.requesterEmail}) souhaite rejoindre votre entreprise <strong>${data.tenantName}</strong>.</p>
          <div style="background-color: #f5f5f5; padding: 16px; border-radius: 4px; margin: 16px 0;">
            <p style="margin: 0;"><strong>Rôle demandé:</strong> ${data.roleName}</p>
            ${data.message ? `<p style="margin: 8px 0 0 0;"><strong>Message:</strong><br/>${data.message}</p>` : ''}
          </div>
          <a href="${dashboardUrl}" style="display: inline-block; padding: 12px 24px; background-color: #667eea; color: white; text-decoration: none; border-radius: 4px; margin: 16px 0;">
            Gérer la demande
          </a>
          <p>Vous pouvez accepter ou refuser cette demande depuis votre tableau de bord.</p>
          <hr style="margin: 24px 0; border: none; border-top: 1px solid #e0e0e0;">
          <p style="color: #666; font-size: 12px;">FinanSee - Plateforme SaaS de Gestion d'Entreprise avec IA</p>
        </div>
      `,
    };

    try {
      // Check if email is configured
      if (!SMTP_USER || !SMTP_PASSWORD) {
        logger.warn('Email service not configured. Skipping join request notification email send.');
        return;
      }

      const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_PORT === 465,
        auth: {
          user: SMTP_USER,
          pass: SMTP_PASSWORD,
        },
      });

      await transporter.sendMail(mailOptions);
      logger.info(`Join request notification sent to ${data.ownerEmail}`);
    } catch (error) {
      logger.error('Error sending join request notification:', error);
      throw new Error('Failed to send join request notification');
    }
  }

  static async sendJoinRequestAccepted(data: {
    userEmail: string;
    userName: string;
    tenantName: string;
    roleName: string;
  }): Promise<void> {
    const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
    const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587');
    const SMTP_USER = process.env.SMTP_USER || '';
    const SMTP_PASSWORD = process.env.SMTP_PASSWORD || '';
    const EMAIL_FROM = process.env.EMAIL_FROM || 'noreply@finansee.com';
    const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4200';

    const dashboardUrl = `${FRONTEND_URL}/dashboard`;
    
    const mailOptions = {
      from: EMAIL_FROM,
      to: data.userEmail,
      subject: `✅ Demande acceptée - ${data.tenantName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #10b981;">✅ Demande acceptée avec succès !</h1>
          <p>Bonjour ${data.userName},</p>
          <p>Votre demande pour rejoindre l'entreprise <strong>${data.tenantName}</strong> a été acceptée.</p>
          <div style="background-color: #f0fdf4; padding: 16px; border-radius: 4px; margin: 16px 0; border-left: 4px solid #10b981;">
            <p style="margin: 0;"><strong>Rôle attribué:</strong> ${data.roleName}</p>
          </div>
          <p>Vous avez désormais accès à l'espace de travail de <strong>${data.tenantName}</strong>.</p>
          <a href="${dashboardUrl}" style="display: inline-block; padding: 12px 24px; background-color: #10b981; color: white; text-decoration: none; border-radius: 4px; margin: 16px 0;">
            Accéder à mon espace
          </a>
          <hr style="margin: 24px 0; border: none; border-top: 1px solid #e0e0e0;">
          <p style="color: #666; font-size: 12px;">FinanSee - Plateforme SaaS de Gestion d'Entreprise avec IA</p>
        </div>
      `,
    };

    try {
      // Check if email is configured
      if (!SMTP_USER || !SMTP_PASSWORD) {
        logger.warn('Email service not configured. Skipping join request accepted notification email send.');
        return;
      }

      const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_PORT === 465,
        auth: {
          user: SMTP_USER,
          pass: SMTP_PASSWORD,
        },
      });

      await transporter.sendMail(mailOptions);
      logger.info(`Join request accepted notification sent to ${data.userEmail}`);
    } catch (error) {
      logger.error('Error sending join request accepted notification:', error);
      throw new Error('Failed to send join request accepted notification');
    }
  }

  static async sendJoinRequestRejected(data: {
    userEmail: string;
    userName: string;
    tenantName: string;
    rejectionReason: string;
  }): Promise<void> {
    const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
    const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587');
    const SMTP_USER = process.env.SMTP_USER || '';
    const SMTP_PASSWORD = process.env.SMTP_PASSWORD || '';
    const EMAIL_FROM = process.env.EMAIL_FROM || 'noreply@finansee.com';
    const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4200';

    const homeUrl = `${FRONTEND_URL}/home`;
    
    const mailOptions = {
      from: EMAIL_FROM,
      to: data.userEmail,
      subject: `❌ Demande non aboutie - ${data.tenantName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #ef4444;">❌ Demande de rattachement non aboutie</h1>
          <p>Bonjour ${data.userName},</p>
          <p>Votre demande pour rejoindre l'entreprise <strong>${data.tenantName}</strong> n'a pas été acceptée.</p>
          ${data.rejectionReason && data.rejectionReason !== 'No reason provided' ? `
          <div style="background-color: #fef2f2; padding: 16px; border-radius: 4px; margin: 16px 0; border-left: 4px solid #ef4444;">
            <p style="margin: 0;"><strong>Raison:</strong><br/>${data.rejectionReason}</p>
          </div>
          ` : ''}
          <p>Vous pouvez faire une nouvelle demande ultérieurement ou contacter directement l'entreprise.</p>
          <a href="${homeUrl}" style="display: inline-block; padding: 12px 24px; background-color: #667eea; color: white; text-decoration: none; border-radius: 4px; margin: 16px 0;">
            Retour à l'accueil
          </a>
          <hr style="margin: 24px 0; border: none; border-top: 1px solid #e0e0e0;">
          <p style="color: #666; font-size: 12px;">FinanSee - Plateforme SaaS de Gestion d'Entreprise avec IA</p>
        </div>
      `,
    };

    try {
      // Check if email is configured
      if (!SMTP_USER || !SMTP_PASSWORD) {
        logger.warn('Email service not configured. Skipping join request rejected notification email send.');
        return;
      }

      const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_PORT === 465,
        auth: {
          user: SMTP_USER,
          pass: SMTP_PASSWORD,
        },
      });

      await transporter.sendMail(mailOptions);
      logger.info(`Join request rejected notification sent to ${data.userEmail}`);
    } catch (error) {
      logger.error('Error sending join request rejected notification:', error);
      throw new Error('Failed to send join request rejected notification');
    }
  }
}
