import { TenantJoinRequest } from '../models/tenant-join-request.model';
import { Tenant } from '../models/tenant.model';
import { User } from '../models/user.model';
import { Role } from '../models/role.model';
import { UserTenant } from '../models/user-tenant.model';
import { logger } from '../utils/logger';
import { EmailService } from './email.service';
import { sequelize } from '../config/database';
import { Op } from 'sequelize';

export interface CreateJoinRequestData {
  userId: string;
  tenantId: string;
  requestedRoleId: string;
  message?: string;
}

export interface ReviewJoinRequestData {
  requestId: string;
  reviewerId: string;
  status: 'approved' | 'rejected';
  rejectionReason?: string;
}

export class JoinRequestService {
  /**
   * Search for a tenant by SIRET number
   * Handles SIRET with or without spaces (e.g., "85214785200025" or "852 147 852 00025")
   */
  static async searchTenantBySiret(siret: string) {
    try {
      // Normalize SIRET by removing all spaces
      const cleanedSiret = siret.replace(/\s/g, '');

      logger.info(`Searching for tenant with SIRET: ${cleanedSiret}`);

      // Try direct search first (SIRET stored without spaces)
      let tenant = await Tenant.findOne({
        where: { siret: cleanedSiret },
        attributes: ['id', 'name', 'siret', 'address', 'phone', 'email'],
      });

      // If not found, try with REPLACE function (in case SIRET has spaces)
      if (!tenant) {
        tenant = await Tenant.findOne({
          where: sequelize.where(
            sequelize.fn('REPLACE', sequelize.col('siret'), ' ', ''),
            Op.eq,
            cleanedSiret
          ),
          attributes: ['id', 'name', 'siret', 'address', 'phone', 'email'],
        });
      }

      if (!tenant) {
        logger.warn(`Tenant not found for SIRET: ${cleanedSiret}`);
        throw new Error('Tenant not found');
      }

      logger.info(`Tenant found: ${tenant.id} - ${tenant.name}`);

      // Get the Business Owner info
      const ownerRelation = await UserTenant.findOne({
        where: { tenantId: tenant.id },
        include: [
          { model: User, as: 'user', attributes: ['firstName', 'lastName'] },
          { model: Role, as: 'role', where: { name: 'Business Owner' } },
        ],
        paranoid: true,
      });

      if (!ownerRelation) {
        logger.warn(`No Business Owner found for tenant: ${tenant.id}`);
      }

      const result = {
        tenant,
        owner: ownerRelation?.user 
          ? {
              firstName: ownerRelation.user.firstName,
              lastName: ownerRelation.user.lastName,
            }
          : null,
      };

      logger.info(`Search result: ${JSON.stringify(result)}`);
      return result;
    } catch (error: any) {
      logger.error(`Error searching tenant by SIRET: ${error.message}`, error);
      throw error;
    }
  }

  /**
   * Create a join request
   */
  static async createJoinRequest(data: CreateJoinRequestData) {
    const { userId, tenantId, requestedRoleId, message } = data;

    // Check if tenant exists
    const tenant = await Tenant.findByPk(tenantId);
    if (!tenant) {
      throw new Error('Tenant not found');
    }

    // Check if user exists
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Check if user is already a member of this tenant (excluding soft-deleted records)
    const existingMembership = await UserTenant.findOne({
      where: { userId, tenantId },
      paranoid: true, // Explicitly exclude soft-deleted records
    });

    if (existingMembership) {
      throw new Error('User is already a member of this tenant');
    }

    // Check if there's already a pending request
    const existingRequest = await TenantJoinRequest.findOne({
      where: { userId, tenantId, status: 'pending' },
    });

    if (existingRequest) {
      throw new Error('A pending join request already exists for this tenant');
    }

    // Check if role exists
    const role = await Role.findByPk(requestedRoleId);
    if (!role) {
      throw new Error('Role not found');
    }

    // Create the join request
    const joinRequest = await TenantJoinRequest.create({
      userId,
      tenantId,
      requestedRoleId,
      message,
      status: 'pending',
    });

    logger.info(`Join request created: User ${userId} -> Tenant ${tenantId}`);

    // Send notification to Business Owner
    const ownerRelation = await UserTenant.findOne({
      where: { tenantId },
      include: [
        { model: User, as: 'user' },
        { model: Role, as: 'role', where: { name: 'Business Owner' } },
      ],
    });

    if (ownerRelation && ownerRelation.user) {
      await EmailService.sendJoinRequestNotification({
        ownerEmail: ownerRelation.user.email,
        ownerName: `${ownerRelation.user.firstName} ${ownerRelation.user.lastName}`,
        requesterName: `${user.firstName} ${user.lastName}`,
        requesterEmail: user.email,
        tenantName: tenant.name,
        roleName: role.name,
        message: message || '',
      });
    }

    return joinRequest;
  }

  /**
   * Get all pending join requests for a tenant
   */
  static async getTenantJoinRequests(tenantId: string, reviewerId: string, status?: string) {
    // Check if reviewer has permission to view requests (must be Business Owner or Business Admin)
    const reviewerRelation = await UserTenant.findOne({
      where: { userId: reviewerId, tenantId },
      include: [
        { model: Role, as: 'role' },
      ],
    });

    if (!reviewerRelation) {
      throw new Error('Access denied');
    }

    const role = reviewerRelation.role;
    if (!role || !['Business Owner', 'Business Admin'].includes(role.name)) {
      throw new Error('Insufficient permissions');
    }

    const whereClause: any = { tenantId };
    if (status) {
      whereClause.status = status;
    }

    const requests = await TenantJoinRequest.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email', 'created_at', 'emailVerified'],
        },
        {
          model: Role,
          as: 'requestedRole',
          attributes: ['id', 'name', 'description', 'permissions'],
        },
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    return requests;
  }

  /**
   * Get join requests made by a user
   */
  static async getUserJoinRequests(userId: string) {
    const requests = await TenantJoinRequest.findAll({
      where: { userId },
      include: [
        {
          model: Tenant,
          as: 'tenant',
          attributes: ['id', 'name', 'siret', 'address'],
        },
        {
          model: Role,
          as: 'requestedRole',
          attributes: ['id', 'name', 'description'],
        },
        {
          model: User,
          as: 'reviewer',
          attributes: ['id', 'firstName', 'lastName'],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    return requests;
  }

  /**
   * Review (approve or reject) a join request
   */
  static async reviewJoinRequest(data: ReviewJoinRequestData) {
    const { requestId, reviewerId, status, rejectionReason } = data;

    const joinRequest = await TenantJoinRequest.findByPk(requestId, {
      include: [
        { model: User, as: 'user' },
        { model: Tenant, as: 'tenant' },
        { model: Role, as: 'requestedRole' },
      ],
    });

    if (!joinRequest) {
      throw new Error('Join request not found');
    }

    if (joinRequest.status !== 'pending') {
      throw new Error('Join request has already been reviewed');
    }

    // Check if reviewer has permission (must be Business Owner or Business Admin)
    const reviewerRelation = await UserTenant.findOne({
      where: { userId: reviewerId, tenantId: joinRequest.tenantId },
      include: [{ model: Role, as: 'role' }],
    });

    if (!reviewerRelation) {
      throw new Error('Access denied');
    }

    const role = reviewerRelation.role;
    if (!role || !['Business Owner', 'Business Admin'].includes(role.name)) {
      throw new Error('Insufficient permissions');
    }

    // Update the join request
    await joinRequest.update({
      status,
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
      rejectionReason: status === 'rejected' ? rejectionReason : undefined,
    });

    logger.info(`Join request ${requestId} ${status} by ${reviewerId}`);

    // If approved, add user to tenant
    if (status === 'approved') {
      await UserTenant.create({
        userId: joinRequest.userId,
        tenantId: joinRequest.tenantId,
        roleId: joinRequest.requestedRoleId,
      });

      logger.info(`User ${joinRequest.userId} added to tenant ${joinRequest.tenantId}`);

      // Send acceptance email
      if (joinRequest.user && joinRequest.tenant && joinRequest.requestedRole) {
        await EmailService.sendJoinRequestAccepted({
          userEmail: joinRequest.user.email,
          userName: `${joinRequest.user.firstName} ${joinRequest.user.lastName}`,
          tenantName: joinRequest.tenant.name,
          roleName: joinRequest.requestedRole.name,
        });
      }
    } else if (status === 'rejected') {
      // Send rejection email
      if (joinRequest.user && joinRequest.tenant) {
        await EmailService.sendJoinRequestRejected({
          userEmail: joinRequest.user.email,
          userName: `${joinRequest.user.firstName} ${joinRequest.user.lastName}`,
          tenantName: joinRequest.tenant.name,
          rejectionReason: rejectionReason || 'No reason provided',
        });
      }
    }

    return joinRequest;
  }

  /**
   * Cancel a join request (by the requester)
   */
  static async cancelJoinRequest(requestId: string, userId: string) {
    const joinRequest = await TenantJoinRequest.findByPk(requestId);

    if (!joinRequest) {
      throw new Error('Join request not found');
    }

    if (joinRequest.userId !== userId) {
      throw new Error('Access denied');
    }

    if (joinRequest.status !== 'pending') {
      throw new Error('Only pending requests can be cancelled');
    }

    await joinRequest.update({ status: 'cancelled' });

    logger.info(`Join request ${requestId} cancelled by user ${userId}`);

    return joinRequest;
  }
}
