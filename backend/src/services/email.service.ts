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
  // New: Send member invitation with credentials
  static async sendMemberInvitationEmail(data: {
    email: string;
    password: string;
    firstName: string;
    tenantName: string;
    roleName: string;
    inviterName: string;
  }): Promise<void> {
    const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
    const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587');
    const SMTP_USER = process.env.SMTP_USER || '';
    const SMTP_PASSWORD = process.env.SMTP_PASSWORD || '';
    const EMAIL_FROM = process.env.EMAIL_FROM || 'noreply@finansee.com';
    const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4200';

    const loginUrl = `${FRONTEND_URL}/login`;
    
    const mailOptions = {
      from: EMAIL_FROM,
      to: data.email,
      subject: `🎉 Bienvenue chez ${data.tenantName} - Vos identifiants FinanSee`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #667eea;">🎉 Bienvenue sur FinanSee!</h1>
          <p>Bonjour ${data.firstName},</p>
          <p><strong>${data.inviterName}</strong> vous a invité à rejoindre <strong>${data.tenantName}</strong> en tant que <strong>${data.roleName}</strong>.</p>
          
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 24px; border-radius: 12px; margin: 24px 0; color: white;">
            <h2 style="margin: 0 0 16px 0; color: white; font-size: 18px;">🔐 Vos identifiants de connexion</h2>
            <div style="background: rgba(255,255,255,0.2); padding: 16px; border-radius: 8px; margin-bottom: 12px;">
              <p style="margin: 0; font-weight: 600;">Email:</p>
              <p style="margin: 4px 0 0 0; font-size: 18px; font-family: 'Courier New', monospace;">${data.email}</p>
            </div>
            <div style="background: rgba(255,255,255,0.2); padding: 16px; border-radius: 8px;">
              <p style="margin: 0; font-weight: 600;">Mot de passe temporaire:</p>
              <p style="margin: 4px 0 0 0; font-size: 18px; font-family: 'Courier New', monospace; letter-spacing: 2px;">${data.password}</p>
            </div>
          </div>

          <div style="background-color: #fff3cd; padding: 16px; border-radius: 8px; margin: 16px 0; border-left: 4px solid #ffc107;">
            <p style="margin: 0; color: #856404;"><strong>⚠️ Important:</strong> Pour votre sécurité, nous vous recommandons de changer ce mot de passe temporaire dès votre première connexion.</p>
          </div>

          <a href="${loginUrl}" style="display: inline-block; padding: 14px 32px; background-color: #667eea; color: white; text-decoration: none; border-radius: 8px; margin: 16px 0; font-weight: 600; font-size: 16px;">
            🚀 Se connecter maintenant
          </a>

          <div style="background-color: #f0f4ff; padding: 20px; border-radius: 8px; margin: 24px 0;">
            <h3 style="color: #667eea; margin: 0 0 12px 0;">📋 Informations de votre compte</h3>
            <p style="margin: 8px 0;"><strong>Entreprise:</strong> ${data.tenantName}</p>
            <p style="margin: 8px 0;"><strong>Rôle:</strong> ${data.roleName}</p>
            <p style="margin: 8px 0;"><strong>Invité par:</strong> ${data.inviterName}</p>
          </div>

          <p style="color: #666;">Si vous pensez avoir reçu ce message par erreur, veuillez l'ignorer.</p>
          
          <hr style="margin: 24px 0; border: none; border-top: 1px solid #e0e0e0;">
          <p style="color: #666; font-size: 12px;">FinanSee - Plateforme SaaS de Gestion d'Entreprise avec IA</p>
        </div>
      `,
    };

    try {
      if (!SMTP_USER || !SMTP_PASSWORD) {
        logger.warn('Email service not configured. Skipping member invitation email send.');
        logger.info('Member credentials:', { email: data.email, password: data.password });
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
      logger.info(`Member invitation email sent to ${data.email}`);
    } catch (error) {
      logger.error('Error sending member invitation email:', error);
      throw new Error('Failed to send member invitation email');
    }
  }

  // Send Quote by Email
  static async sendQuoteEmail(data: {
    quoteNumber: string;
    customerEmail: string;
    customerName: string;
    subject: string;
    message: string;
    totalTTC: number;
    totalHT: number;
    currency?: string;
    pdfBase64?: string; // Base64 encoded PDF if available
  }): Promise<void> {
    const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
    const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587');
    const SMTP_USER = process.env.SMTP_USER || '';
    const SMTP_PASSWORD = process.env.SMTP_PASSWORD || '';
    const EMAIL_FROM = process.env.EMAIL_FROM || 'noreply@finansee.com';
    const COMPANY_NAME = process.env.COMPANY_NAME || 'FinanSee';

    // Format message lines
    const messageLines = data.message.split('\n')
      .map(line => `<p style="margin: 4px 0; line-height: 1.6;">${line}</p>`)
      .join('');

    const mailOptions: any = {
      from: EMAIL_FROM,
      to: data.customerEmail,
      subject: data.subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 24px; border-radius: 12px 12px 0 0; color: white;">
            <h1 style="margin: 0; font-size: 24px;">📄 Devis Reçu</h1>
            <p style="margin: 8px 0 0 0; opacity: 0.9;">Devis n° ${data.quoteNumber}</p>
          </div>
          
          <div style="background-color: #f8f9fa; padding: 24px; border-radius: 0 0 12px 12px;">
            <p style="margin: 0 0 16px 0; font-size: 16px;">Bonjour ${data.customerName},</p>
            
            <div style="background-color: white; padding: 16px; border-radius: 8px; margin-bottom: 16px; border-left: 4px solid #667eea;">
              ${messageLines}
            </div>

            <div style="background-color: white; padding: 16px; border-radius: 8px; margin-bottom: 16px;">
              <h3 style="color: #667eea; margin: 0 0 12px 0;">📊 Récapitulatif du Devis</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <tr style="border-bottom: 1px solid #e0e0e0;">
                  <td style="padding: 8px; font-weight: 600;">Montant HT</td>
                  <td style="padding: 8px; text-align: right;">${new Intl.NumberFormat('fr-FR', { style: 'currency', currency: data.currency || 'EUR' }).format(data.totalHT)}</td>
                </tr>
                <tr style="border-bottom: 1px solid #e0e0e0;">
                  <td style="padding: 8px;">TVA estimée</td>
                  <td style="padding: 8px; text-align: right;">${new Intl.NumberFormat('fr-FR', { style: 'currency', currency: data.currency || 'EUR' }).format(data.totalTTC - data.totalHT)}</td>
                </tr>
                <tr style="background-color: #f0f4ff;">
                  <td style="padding: 12px; font-weight: 700; color: #667eea;">Total TTC</td>
                  <td style="padding: 12px; text-align: right; font-weight: 700; color: #667eea; font-size: 18px;">${new Intl.NumberFormat('fr-FR', { style: 'currency', currency: data.currency || 'EUR' }).format(data.totalTTC)}</td>
                </tr>
              </table>
            </div>

            <div style="background-color: #e7f3ff; padding: 12px; border-radius: 8px; margin-bottom: 16px; border-left: 4px solid #0084ff;">
              <p style="margin: 0; color: #0066cc;"><strong>📎 Pièce jointe:</strong> Le document PDF du devis est joint à cet email.</p>
            </div>

            <p style="color: #666; font-size: 14px; margin: 16px 0 0 0;">Cordialement,<br><strong>${COMPANY_NAME}</strong></p>
          </div>

          <hr style="margin: 24px 0; border: none; border-top: 1px solid #e0e0e0;">
          <p style="color: #999; font-size: 12px; text-align: center;">
            ${COMPANY_NAME} - Plateforme SaaS de Gestion d'Entreprise avec IA<br>
            Cet email a été envoyé automatiquement. Ne pas répondre à cet email.
          </p>
        </div>
      `,
    };

    // Add attachments if PDF is provided
    if (data.pdfBase64) {
      mailOptions.attachments = [
        {
          filename: `devis-${data.quoteNumber}.pdf`,
          content: Buffer.from(data.pdfBase64, 'base64'),
          contentType: 'application/pdf'
        }
      ];
    }

    try {
      if (!SMTP_USER || !SMTP_PASSWORD) {
        logger.warn('Email service not configured. Skipping quote email send.');
        logger.info('Quote email would be sent to:', data.customerEmail);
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
      logger.info(`Quote email sent to ${data.customerEmail} (Quote: ${data.quoteNumber})`);
    } catch (error) {
      logger.error('Error sending quote email:', error);
      throw new Error('Failed to send quote email');
    }
  }
}
