import { Request, Response, NextFunction } from 'express';
import { JoinRequestService } from '../services/join-request.service';
import { logger } from '../utils/logger';

export class JoinRequestController {
  /**
   * Search for a tenant by SIRET number
   * POST /api/join-requests/search-tenant
   */
  static async searchTenant(req: Request, res: Response, next: NextFunction) {
    try {
      let { siret } = req.body;

      if (!siret) {
        return res.status(400).json({ error: 'SIRET number is required' });
      }

      // Clean SIRET: remove spaces and non-digit characters
      const cleanedSiret = siret.replace(/\D/g, '');

      logger.info(`Search tenant request: raw="${siret}", cleaned="${cleanedSiret}"`);

      if (cleanedSiret.length !== 14) {
        return res.status(400).json({ error: 'Valid SIRET number (14 digits) is required' });
      }

      const result = await JoinRequestService.searchTenantBySiret(cleanedSiret);

      logger.info(`Search tenant success: ${result.tenant.id}`);
      return res.status(200).json(result);
    } catch (error: any) {
      logger.error('Search tenant error:', error);
      if (error.message === 'Tenant not found') {
        return res.status(404).json({ error: 'No tenant found with this SIRET number' });
      }
      return next(error);
    }
  }

  /**
   * Create a new join request
   * POST /api/join-requests
   */
  static async createJoinRequest(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { tenantId, requestedRoleId, message } = req.body;

      if (!tenantId || !requestedRoleId) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const joinRequest = await JoinRequestService.createJoinRequest({
        userId,
        tenantId,
        requestedRoleId,
        message,
      });

      return res.status(201).json({
        message: 'Join request submitted successfully',
        joinRequest,
      });
    } catch (error: any) {
      logger.error('Create join request error:', error);
      if (error.message === 'Tenant not found') {
        return res.status(404).json({ error: 'Tenant not found' });
      }
      if (error.message === 'User is already a member of this tenant') {
        return res.status(409).json({ error: error.message });
      }
      if (error.message === 'A pending join request already exists for this tenant') {
        return res.status(409).json({ error: error.message });
      }
      if (error.message === 'Role not found') {
        return res.status(404).json({ error: error.message });
      }
      return next(error);
    }
  }

  /**
   * Get join requests for a tenant (Business Owner/Business Admin view)
   * GET /api/join-requests/tenant/:tenantId
   */
  static async getTenantJoinRequests(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { tenantId } = req.params;
      const { status } = req.query;

      const requests = await JoinRequestService.getTenantJoinRequests(
        tenantId,
        userId,
        status as string | undefined
      );

      return res.status(200).json(requests);
    } catch (error: any) {
      logger.error('Get tenant join requests error:', error);
      if (error.message === 'Access denied') {
        return res.status(403).json({ error: error.message });
      }
      if (error.message === 'Insufficient permissions') {
        return res.status(403).json({ error: error.message });
      }
      return next(error);
    }
  }

  /**
   * Get user's own join requests
   * GET /api/join-requests/my-requests
   */
  static async getUserJoinRequests(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const requests = await JoinRequestService.getUserJoinRequests(userId);

      return res.status(200).json(requests);
    } catch (error: any) {
      logger.error('Get user join requests error:', error);
      return next(error);
    }
  }

  /**
   * Review (approve or reject) a join request
   * PATCH /api/join-requests/:requestId/review
   */
  static async reviewJoinRequest(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { requestId } = req.params;
      const { status, rejectionReason } = req.body;

      if (!status || !['approved', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'Valid status (approved or rejected) is required' });
      }

      const joinRequest = await JoinRequestService.reviewJoinRequest({
        requestId,
        reviewerId: userId,
        status,
        rejectionReason,
      });

      return res.status(200).json({
        message: `Join request ${status}`,
        joinRequest,
      });
    } catch (error: any) {
      logger.error('Review join request error:', error);
      if (error.message === 'Join request not found') {
        return res.status(404).json({ error: error.message });
      }
      if (error.message === 'Join request has already been reviewed') {
        return res.status(409).json({ error: error.message });
      }
      if (error.message === 'Access denied') {
        return res.status(403).json({ error: error.message });
      }
      if (error.message === 'Insufficient permissions') {
        return res.status(403).json({ error: error.message });
      }
      return next(error);
    }
  }

  /**
   * Cancel a join request
   * DELETE /api/join-requests/:requestId
   */
  static async cancelJoinRequest(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { requestId } = req.params;

      const joinRequest = await JoinRequestService.cancelJoinRequest(requestId, userId);

      return res.status(200).json({
        message: 'Join request cancelled',
        joinRequest,
      });
    } catch (error: any) {
      logger.error('Cancel join request error:', error);
      if (error.message === 'Join request not found') {
        return res.status(404).json({ error: error.message });
      }
      if (error.message === 'Access denied') {
        return res.status(403).json({ error: error.message });
      }
      if (error.message === 'Only pending requests can be cancelled') {
        return res.status(409).json({ error: error.message });
      }
      return next(error);
    }
  }
}
