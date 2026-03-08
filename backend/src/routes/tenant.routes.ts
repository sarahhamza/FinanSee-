import { Router } from 'express';
import { TenantController } from '../controllers/tenant.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// POST /api/tenants (admin only - US-004)
router.post('/', authMiddleware, TenantController.createTenant);

// GET /api/tenants (get user's tenants)
router.get('/', authMiddleware, TenantController.getUserTenants);

// GET /api/tenants/:tenantId
router.get('/:tenantId', authMiddleware, TenantController.getTenant);

// PUT /api/tenants/:tenantId (US-005)
router.put('/:tenantId', authMiddleware, TenantController.updateTenant);

// GET /api/tenants/:tenantId/users
router.get('/:tenantId/users', authMiddleware, TenantController.getTenantUsers);

export default router;
