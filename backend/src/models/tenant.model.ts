import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface TenantAttributes {
  id: string;
  name: string;
  slug: string;
  siret?: string;
  address?: string;
  phone?: string;
  email?: string;
  logoUrl?: string;
  defaultVatRate: number;
  currency: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

interface TenantCreationAttributes extends Optional<TenantAttributes, 'id' | 'defaultVatRate' | 'currency'> {}

class Tenant extends Model<TenantAttributes, TenantCreationAttributes> implements TenantAttributes {
  public id!: string;
  public name!: string;
  public slug!: string;
  public siret?: string;
  public address?: string;
  public phone?: string;
  public email?: string;
  public logoUrl?: string;
  public defaultVatRate!: number;
  public currency!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public readonly deletedAt?: Date;
}

Tenant.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    siret: {
      type: DataTypes.STRING(14),
      allowNull: true,
      validate: {
        len: [14, 14],
        isNumeric: true,
      },
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: {
        isEmail: true,
      },
    },
    logoUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    defaultVatRate: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 20.00,
    },
    currency: {
      type: DataTypes.STRING(3),
      defaultValue: 'EUR',
    },
  },
  {
    sequelize,
    tableName: 'tenants',
    modelName: 'Tenant',
  }
);

export { Tenant, TenantAttributes, TenantCreationAttributes };
