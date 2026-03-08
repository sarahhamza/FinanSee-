import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface RoleAttributes {
  id: string;
  name: string;
  description?: string;
  permissions: object;
  createdAt?: Date;
}

interface RoleCreationAttributes extends Optional<RoleAttributes, 'id' | 'permissions'> {}

class Role extends Model<RoleAttributes, RoleCreationAttributes> implements RoleAttributes {
  declare id: string;
  declare name: string;
  declare description?: string;
  declare permissions: object;

  declare readonly createdAt: Date;
}

Role.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    permissions: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },
  },
  {
    sequelize,
    tableName: 'roles',
    modelName: 'Role',
    underscored: true,
    timestamps: true,
    updatedAt: false,
  }
);

export { Role, RoleAttributes, RoleCreationAttributes };
