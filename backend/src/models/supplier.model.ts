import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import type { Tenant } from './tenant.model';

interface SupplierAttributes {
  id: string;
  tenantId: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  siret?: string;
  category: string;
  paymentTermsDays?: number; // Payment delay in days
  paymentMethods?: string; // Comma-separated: bank_transfer, credit_card, check
  evaluationScore?: number; // Score from 0-100 based on performance
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

interface SupplierCreationAttributes extends Optional<SupplierAttributes, 'id' | 'isActive'> {}

class Supplier extends Model<SupplierAttributes, SupplierCreationAttributes> implements SupplierAttributes {
  declare id: string;
  declare tenantId: string;
  declare name: string;
  declare email?: string;
  declare phone?: string;
  declare address?: string;
  declare city?: string;
  declare postalCode?: string;
  declare country?: string;
  declare siret?: string;
  declare category: string;
  declare paymentTermsDays?: number;
  declare paymentMethods?: string;
  declare evaluationScore?: number;
  declare isActive: boolean;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt?: Date;

  // Association properties
  declare readonly tenant?: Tenant;
}

Supplier.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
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
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    postalCode: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'postal_code',
    },
    country: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    siret: {
      type: DataTypes.STRING(14),
      allowNull: true,
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'category',
    },
    paymentTermsDays: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'payment_terms_days',
    },
    paymentMethods: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'payment_methods',
    },
    evaluationScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'evaluation_score',
      validate: {
        min: 0,
        max: 100,
      },
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active',
    },
  },
  {
    sequelize,
    tableName: 'suppliers',
    modelName: 'Supplier',
    underscored: true,
    timestamps: true,
    paranoid: true,
    indexes: [
      {
        fields: ['tenant_id', 'is_active'],
      },
      {
        fields: ['tenant_id', 'siret'],
        unique: true,
        name: 'suppliers_tenant_siret_unique'
      },
    ],
  }
);

export { Supplier, SupplierAttributes, SupplierCreationAttributes };
