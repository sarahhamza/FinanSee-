import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import type { User } from './user.model';
import type { Tenant } from './tenant.model';
import type { Role } from './role.model';
import type { CustomRole } from './custom-role.model';

interface UserTenantAttributes {
  id: string;
  userId: string;
  tenantId: string;
  roleId: string;
  customRoleId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserTenantCreationAttributes extends Optional<UserTenantAttributes, 'id' | 'customRoleId'> {}

class UserTenant extends Model<UserTenantAttributes, UserTenantCreationAttributes> implements UserTenantAttributes {
  declare id: string;
  declare userId: string;
  declare tenantId: string;
  declare roleId: string;
  declare customRoleId?: string;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  // Association properties
  declare readonly user?: User;
  declare readonly tenant?: Tenant;
  declare readonly role?: Role;
  declare readonly customRole?: CustomRole;
}

UserTenant.init(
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
    roleId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'role_id',
      references: {
        model: 'roles',
        key: 'id',
      },
    },
    customRoleId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'custom_role_id',
      references: {
        model: 'custom_roles',
        key: 'id',
      },
      onDelete: 'SET NULL',
    },
  },
  {
    sequelize,
    tableName: 'user_tenants',
    modelName: 'UserTenant',
    underscored: true,
    timestamps: true,
    paranoid: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'tenant_id'],
      },
    ],
  }
);

export { UserTenant, UserTenantAttributes, UserTenantCreationAttributes };
