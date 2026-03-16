import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { MemberInviteController } from '../modules/member-invite/member-invite.controller';

const router = Router();

router.post('/invite-member', authMiddleware, MemberInviteController.inviteMember);

export default router;
