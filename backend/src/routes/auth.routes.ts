import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// POST /api/auth/register - US-001
router.post('/register', AuthController.register);

// POST /api/auth/login - US-002
router.post('/login', AuthController.login);

// POST /api/auth/forgot-password - US-003
router.post('/forgot-password', AuthController.forgotPassword);

// POST /api/auth/reset-password - US-003
router.post('/reset-password', AuthController.resetPassword);

// GET /api/auth/verify-email/:token - US-001
router.get('/verify-email/:token', AuthController.verifyEmail);

// POST /api/auth/change-password - Change password (requires authentication)
router.post('/change-password', authMiddleware, AuthController.changePassword);

export default router;
