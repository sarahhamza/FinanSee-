import { Router } from 'express';
import { InvitationController } from '../controllers/invitation.controller';
import { authMiddleware, optionalAuthMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// POST /api/invitations (requires auth - US-006)
router.post('/', authMiddleware, InvitationController.createInvitation);

// POST /api/invitations/invite-member (requires auth - US-17: Direct invitation with account creation)
router.post('/invite-member', authMiddleware, InvitationController.inviteMemberDirect);

// GET /api/invitations/my-invitations (requires auth - get current user's invitations)
router.get('/my-invitations', authMiddleware, InvitationController.getMyInvitations);

// GET /api/invitations/tenant/:tenantId (requires auth - list tenant invitations)
router.get('/tenant/:tenantId', authMiddleware, InvitationController.getTenantInvitations);

// DELETE /api/invitations/:id (requires auth - cancel invitation)
router.delete('/:id', authMiddleware, InvitationController.cancelInvitation);

// GET /api/invitations/verify/:token (public - US-008)
router.get('/verify/:token', InvitationController.getInvitationDetails);

// POST /api/invitations/accept/:token (optional auth - US-008)
router.post('/accept/:token', optionalAuthMiddleware, InvitationController.acceptInvitation);

// POST /api/invitations/reject/:token (public - US-008)
router.post('/reject/:token', InvitationController.rejectInvitation);

export default router;
