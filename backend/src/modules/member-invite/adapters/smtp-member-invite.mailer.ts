import { EmailService } from '../../../services/email.service';
import { MemberInviteMailer, SendMemberInviteMailInput } from '../ports/member-invite.mailer';

export class SmtpMemberInviteMailer implements MemberInviteMailer {
  async sendMemberInvite(input: SendMemberInviteMailInput): Promise<void> {
    await EmailService.sendInvitationEmail(
      input.recipientEmail,
      input.invitationToken,
      input.inviterName,
      input.tenantName,
      input.roleName
    );
  }
}
