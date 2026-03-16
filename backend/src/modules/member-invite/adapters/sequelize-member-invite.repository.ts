import { Invitation } from '../../../models/invitation.model';
import { Role } from '../../../models/role.model';
import { Tenant } from '../../../models/tenant.model';
import { UserTenant } from '../../../models/user-tenant.model';
import { User } from '../../../models/user.model';
import {
  CreateMemberInviteRecordInput,
  MemberInviteInviterContext,
  MemberInviteRepository,
  MemberInviteRoleSummary,
  MemberInviteTenantSummary,
  MemberInviteUserSummary,
} from '../ports/member-invite.repository';

export class SequelizeMemberInviteRepository implements MemberInviteRepository {
  async getInviterContext(userId: string, tenantId: string): Promise<MemberInviteInviterContext | null> {
    const userTenant = await UserTenant.findOne({
      where: { userId, tenantId },
      include: [{ model: Role, as: 'role' }],
    });

    if (!userTenant || !userTenant.role) {
      return null;
    }

    const permissions = (userTenant.role.permissions || {}) as Record<string, unknown>;

    return {
      canManageUsers: Boolean(permissions.manage_users),
    };
  }

  async findUserByEmail(email: string): Promise<MemberInviteUserSummary | null> {
    const user = await User.findOne({ where: { email } });
    return this.toUserSummary(user);
  }

  async isUserMemberOfTenant(userId: string, tenantId: string): Promise<boolean> {
    const member = await UserTenant.findOne({ where: { userId, tenantId } });
    return Boolean(member);
  }

  async hasPendingInvitation(email: string, tenantId: string): Promise<boolean> {
    const invitation = await Invitation.findOne({
      where: { email, tenantId, status: 'pending' },
    });

    return Boolean(invitation);
  }

  async findTenantById(tenantId: string): Promise<MemberInviteTenantSummary | null> {
    const tenant = await Tenant.findByPk(tenantId);
    if (!tenant) {
      return null;
    }

    return {
      id: tenant.id,
      name: tenant.name,
    };
  }

  async findRoleById(roleId: string): Promise<MemberInviteRoleSummary | null> {
    const role = await Role.findByPk(roleId);
    if (!role) {
      return null;
    }

    return {
      id: role.id,
      name: role.name,
    };
  }

  async findUserById(userId: string): Promise<MemberInviteUserSummary | null> {
    const user = await User.findByPk(userId);
    return this.toUserSummary(user);
  }

  async createInvitation(data: CreateMemberInviteRecordInput) {
    const invitation = await Invitation.create({
      email: data.email,
      tenantId: data.tenantId,
      roleId: data.roleId,
      invitedBy: data.invitedBy,
      token: data.token,
      expiresAt: data.expiresAt,
    });

    return {
      id: invitation.id,
      email: invitation.email,
      tenantId: invitation.tenantId,
      roleId: invitation.roleId,
      invitedBy: invitation.invitedBy,
      token: invitation.token,
      expiresAt: invitation.expiresAt,
    };
  }

  private toUserSummary(user: User | null): MemberInviteUserSummary | null {
    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    };
  }
}
