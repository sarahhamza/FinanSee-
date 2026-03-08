import { Router } from 'express';
import { CustomRoleController } from '../controllers/custom-role.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// US-22: Custom role management
router.post('/', CustomRoleController.createCustomRole);
router.get('/', CustomRoleController.getCustomRoles);
router.put('/:id', CustomRoleController.updateCustomRole);
router.delete('/:id', CustomRoleController.deleteCustomRole);

export default router;
