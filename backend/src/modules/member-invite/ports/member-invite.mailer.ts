export interface SendMemberInviteMailInput {
  recipientEmail: string;
  invitationToken: string;
  inviterName: string;
  tenantName: string;
  roleName: string;
}

export interface MemberInviteMailer {
  sendMemberInvite(input: SendMemberInviteMailInput): Promise<void>;
}
