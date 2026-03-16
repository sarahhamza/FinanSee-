import { generateInvitationToken } from '../../../utils/jwt';
import { MemberInviteMailer } from '../ports/member-invite.mailer';
import {
  MemberInviteInput,
  MemberInviteRepository,
} from '../ports/member-invite.repository';

export interface InviteMemberResult {
  invitationId: string;
  email: string;
  tenantName: string;
  roleName: string;
  expiresAt: Date;
  emailSent: boolean;
  warning?: string;
  invitationUrl: string;
}

export class InviteMemberUseCase {
  constructor(
    private readonly repository: MemberInviteRepository,
    private readonly mailer: MemberInviteMailer
  ) {}

  async execute(input: MemberInviteInput): Promise<InviteMemberResult> {
    const inviterContext = await this.repository.getInviterContext(input.invitedByUserId, input.tenantId);
    if (!inviterContext) {
      throw new Error('Access denied');
    }

    if (!inviterContext.canManageUsers) {
      throw new Error('Insufficient permissions to invite users');
    }

    const existingUser = await this.repository.findUserByEmail(input.email);
    if (existingUser) {
      const alreadyMember = await this.repository.isUserMemberOfTenant(existingUser.id, input.tenantId);
      if (alreadyMember) {
        throw new Error('User is already a member of this tenant');
      }
    }

    const hasPending = await this.repository.hasPendingInvitation(input.email, input.tenantId);
    if (hasPending) {
      throw new Error('Invitation already sent to this email');
    }

    const tenant = await this.repository.findTenantById(input.tenantId);
    if (!tenant) {
      throw new Error('Tenant not found');
    }

    const role = await this.repository.findRoleById(input.roleId);
    if (!role) {
      throw new Error('Role not found');
    }

    const inviter = await this.repository.findUserById(input.invitedByUserId);
    if (!inviter) {
      throw new Error('Inviter not found');
    }

    const token = generateInvitationToken(input.email, input.tenantId, input.roleId);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invitation = await this.repository.createInvitation({
      email: input.email,
      tenantId: input.tenantId,
      roleId: input.roleId,
      invitedBy: input.invitedByUserId,
      token,
      expiresAt,
    });

    const invitationUrl = `${process.env.FRONTEND_URL || 'http://localhost:4200'}/invitation/accept?token=${token}`;

    let emailSent = true;
    let warning: string | undefined;

    try {
      await this.mailer.sendMemberInvite({
        recipientEmail: input.email,
        invitationToken: token,
        inviterName: `${inviter.firstName} ${inviter.lastName}`,
        tenantName: tenant.name,
        roleName: role.name,
      });
    } catch (_error) {
      emailSent = false;
      warning = 'Invitation created, but email delivery failed. Please configure SMTP or share the invitation link manually.';
    }

    return {
      invitationId: invitation.id,
      email: invitation.email,
      tenantName: tenant.name,
      roleName: role.name,
      expiresAt: invitation.expiresAt,
      emailSent,
      warning,
      invitationUrl,
    };
  }
}
