import { Router } from 'express';

const router = Router();

// GET /api/users (_requires auth - list users in tenant)
router.get('/', (_req, res) => {
  res.status(501).json({ message: 'List users - To be implemented' });
});

// PUT /api/users/:id/role (_requires auth - US-007)
router.put('/:id/role', (_req, res) => {
  res.status(501).json({ message: 'US-007: Update user role - To be implemented' });
});

export default router;
