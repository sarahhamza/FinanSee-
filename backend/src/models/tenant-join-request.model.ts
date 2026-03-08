import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import type { User } from './user.model';
import type { Tenant } from './tenant.model';
import type { Role } from './role.model';

interface TenantJoinRequestAttributes {
  id: string;
  userId: string;
  tenantId: string;
  requestedRoleId: string;
  message?: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  reviewedBy?: string;
  reviewedAt?: Date;
  rejectionReason?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface TenantJoinRequestCreationAttributes 
  extends Optional<TenantJoinRequestAttributes, 'id' | 'status' | 'message'> {}

class TenantJoinRequest 
  extends Model<TenantJoinRequestAttributes, TenantJoinRequestCreationAttributes> 
  implements TenantJoinRequestAttributes {
  declare id: string;
  declare userId: string;
  declare tenantId: string;
  declare requestedRoleId: string;
  declare message?: string;
  declare status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  declare reviewedBy?: string;
  declare reviewedAt?: Date;
  declare rejectionReason?: string;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  // Association properties
  declare readonly user?: User;
  declare readonly tenant?: Tenant;
  declare readonly requestedRole?: Role;
  declare readonly reviewer?: User;
}

TenantJoinRequest.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'tenants',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    requestedRoleId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'roles',
        key: 'id',
      },
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected', 'cancelled'),
      defaultValue: 'pending',
    },
    reviewedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'tenant_join_requests',
    modelName: 'TenantJoinRequest',
    underscored: true,
    timestamps: true,
    paranoid: true,
    indexes: [
      {
        fields: ['user_id', 'tenant_id'],
      },
      {
        fields: ['tenant_id', 'status'],
      },
      {
        fields: ['user_id', 'status'],
      },
    ],
  }
);

export { TenantJoinRequest, TenantJoinRequestAttributes, TenantJoinRequestCreationAttributes };
