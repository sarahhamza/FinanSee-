import { Router } from 'express';

const router = Router();

// POST /api/invitations (_requires auth - US-006)
router.post('/', (_req, res) => {
  res.status(501).json({ message: 'US-006: Create invitation - To be implemented' });
});

// GET /api/invitations (_requires auth - list pending invitations)
router.get('/', (_req, res) => {
  res.status(501).json({ message: 'List invitations - To be implemented' });
});

// DELETE /api/invitations/:id (_requires auth - cancel invitation)
router.delete('/:id', (_req, res) => {
  res.status(501).json({ message: 'Cancel invitation - To be implemented' });
});

// POST /api/invitations/:id/resend (_requires auth)
router.post('/:id/resend', (_req, res) => {
  res.status(501).json({ message: 'Resend invitation - To be implemented' });
});

// GET /api/invitations/verify/:token (public - US-008)
router.get('/verify/:token', (_req, res) => {
  res.status(501).json({ message: 'US-008: Verify invitation token - To be implemented' });
});

// POST /api/invitations/accept/:token (public - US-008)
router.post('/accept/:token', (_req, res) => {
  res.status(501).json({ message: 'US-008: Accept invitation - To be implemented' });
});

export default router;
