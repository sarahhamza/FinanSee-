import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface CustomRoleAttributes {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  permissions: object;
  createdAt?: Date;
  updatedAt?: Date;
}

interface CustomRoleCreationAttributes extends Optional<CustomRoleAttributes, 'id' | 'permissions'> {}

class CustomRole extends Model<CustomRoleAttributes, CustomRoleCreationAttributes> implements CustomRoleAttributes {
  declare id: string;
  declare tenantId: string;
  declare name: string;
  declare description?: string;
  declare permissions: object;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

CustomRole.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'tenant_id',
      references: {
        model: 'tenants',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    permissions: {
      type: DataTypes.JSONB,
      defaultValue: {},
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'custom_roles',
    modelName: 'CustomRole',
    underscored: true,
    timestamps: true,
  }
);

export { CustomRole, CustomRoleAttributes, CustomRoleCreationAttributes };
