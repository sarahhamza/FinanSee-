import { Router } from 'express';

const router = Router();

// POST /api/tenants (admin only - US-004)
router.post('/', (_req, res) => {
  res.status(501).json({ message: 'US-004: Create tenant - To be implemented' });
});

// GET /api/tenants (admin only)
router.get('/', (_req, res) => {
  res.status(501).json({ message: 'List tenants - To be implemented' });
});

// GET /api/tenants/profile (_requires auth)
router.get('/profile', (_req, res) => {
  res.status(501).json({ message: 'US-005: Get tenant profile - To be implemented' });
});

// PUT /api/tenants/profile (_requires auth - US-005)
router.put('/profile', (_req, res) => {
  res.status(501).json({ message: 'US-005: Update tenant profile - To be implemented' });
});

export default router;
