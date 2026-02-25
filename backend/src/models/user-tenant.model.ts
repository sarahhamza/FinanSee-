import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface UserTenantAttributes {
  id: string;
  userId: string;
  tenantId: string;
  roleId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserTenantCreationAttributes extends Optional<UserTenantAttributes, 'id'> {}

class UserTenant extends Model<UserTenantAttributes, UserTenantCreationAttributes> implements UserTenantAttributes {
  public id!: string;
  public userId!: string;
  public tenantId!: string;
  public roleId!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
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
      references: {
        model: 'roles',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'user_tenants',
    modelName: 'UserTenant',
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'tenant_id'],
      },
    ],
  }
);

export { UserTenant, UserTenantAttributes, UserTenantCreationAttributes };
