export interface MemberInviteInput {
  email: string;
  tenantId: string;
  roleId: string;
  invitedByUserId: string;
}

export interface MemberInviteInviterContext {
  canManageUsers: boolean;
}

export interface MemberInviteUserSummary {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface MemberInviteTenantSummary {
  id: string;
  name: string;
}

export interface MemberInviteRoleSummary {
  id: string;
  name: string;
}

export interface MemberInviteRecord {
  id: string;
  email: string;
  tenantId: string;
  roleId: string;
  invitedBy: string;
  token: string;
  expiresAt: Date;
}

export interface CreateMemberInviteRecordInput {
  email: string;
  tenantId: string;
  roleId: string;
  invitedBy: string;
  token: string;
  expiresAt: Date;
}

export interface MemberInviteRepository {
  getInviterContext(userId: string, tenantId: string): Promise<MemberInviteInviterContext | null>;
  findUserByEmail(email: string): Promise<MemberInviteUserSummary | null>;
  isUserMemberOfTenant(userId: string, tenantId: string): Promise<boolean>;
  hasPendingInvitation(email: string, tenantId: string): Promise<boolean>;
  findTenantById(tenantId: string): Promise<MemberInviteTenantSummary | null>;
  findRoleById(roleId: string): Promise<MemberInviteRoleSummary | null>;
  findUserById(userId: string): Promise<MemberInviteUserSummary | null>;
  createInvitation(data: CreateMemberInviteRecordInput): Promise<MemberInviteRecord>;
}
