import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import type { User } from './user.model';
import type { Tenant } from './tenant.model';
import type { Role } from './role.model';

interface InvitationAttributes {
  id: string;
  email: string;
  tenantId: string;
  roleId: string;
  token: string;
  invitedBy: string;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  expiresAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface InvitationCreationAttributes extends Optional<InvitationAttributes, 'id' | 'status'> {}

class Invitation extends Model<InvitationAttributes, InvitationCreationAttributes> implements InvitationAttributes {
  declare id: string;
  declare email: string;
  declare tenantId: string;
  declare roleId: string;
  declare token: string;
  declare invitedBy: string;
  declare status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  declare expiresAt: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  // Association properties
  declare readonly tenant?: Tenant;
  declare readonly role?: Role;
  declare readonly inviter?: User;
}

Invitation.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'tenants',
        key: 'id',
      },
    },
    roleId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'roles',
        key: 'id',
      },
    },
    token: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    invitedBy: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    status: {
      type: DataTypes.ENUM('pending', 'accepted', 'rejected', 'cancelled'),
      defaultValue: 'pending',
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'invitations',
    modelName: 'Invitation',
    underscored: true,
    timestamps: true,
    paranoid: true,
  }
);

export { Invitation, InvitationAttributes, InvitationCreationAttributes };
