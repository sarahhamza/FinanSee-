import { Router } from 'express';

const router = Router();

// POST /api/auth/register
router.post('/register', (_req, res) => {
  res.status(501).json({ message: 'US-001: Registration endpoint - To be implemented' });
});

// POST /api/auth/login
router.post('/login', (_req, res) => {
  res.status(501).json({ message: 'US-002: Login endpoint - To be implemented' });
});

// POST /api/auth/forgot-password
router.post('/forgot-password', (_req, res) => {
  res.status(501).json({ message: 'US-003: Forgot password - To be implemented' });
});

// POST /api/auth/reset-password
router.post('/reset-password', (_req, res) => {
  res.status(501).json({ message: 'US-003: Reset password - To be implemented' });
});

// GET /api/auth/verify-email/:token
router.get('/verify-email/:token', (_req, res) => {
  res.status(501).json({ message: 'US-001: Email verification - To be implemented' });
});

export default router;
