import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// GET /api/users (requires auth - list users in tenant)
router.get('/', authMiddleware, UserController.getTenantUsers);

// GET /api/users/roles (requires auth - get available roles)
router.get('/roles', authMiddleware, UserController.getRoles);

// PUT /api/users/:id/role (requires auth - US-007/US-020)
router.put('/:id/role', authMiddleware, UserController.updateUserRole);

// PUT /api/users/:id (requires auth - Update user profile)
router.put('/:id', authMiddleware, UserController.updateProfile);

// DELETE /api/users/:id (requires auth - US-21)
router.delete('/:id', authMiddleware, UserController.removeUser);

export default router;
