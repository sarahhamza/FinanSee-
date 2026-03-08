import { Router } from 'express';
import { JoinRequestController } from '../controllers/join-request.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

/**
 * @route POST /api/join-requests/search-tenant
 * @desc Search for a tenant by SIRET number
 * @access Protected
 */
router.post('/search-tenant', authMiddleware, JoinRequestController.searchTenant);

/**
 * @route POST /api/join-requests
 * @desc Create a new join request
 * @access Protected
 */
router.post('/', authMiddleware, JoinRequestController.createJoinRequest);

/**
 * @route GET /api/join-requests/my-requests
 * @desc Get user's own join requests
 * @access Protected
 */
router.get('/my-requests', authMiddleware, JoinRequestController.getUserJoinRequests);

/**
 * @route GET /api/join-requests/tenant/:tenantId
 * @desc Get all join requests for a tenant (Business Owner/Business Admin only)
 * @access Protected (Business Owner/Business Admin)
 */
router.get('/tenant/:tenantId', authMiddleware, JoinRequestController.getTenantJoinRequests);

/**
 * @route PATCH /api/join-requests/:requestId/review
 * @desc Review (approve or reject) a join request
 * @access Protected (Business Owner/Business Admin)
 */
router.patch('/:requestId/review', authMiddleware, JoinRequestController.reviewJoinRequest);

/**
 * @route DELETE /api/join-requests/:requestId
 * @desc Cancel a join request
 * @access Protected (Requester only)
 */
router.delete('/:requestId', authMiddleware, JoinRequestController.cancelJoinRequest);

export default router;
