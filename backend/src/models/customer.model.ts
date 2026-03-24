import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import type { Tenant } from './tenant.model';

interface CustomerAttributes {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  postalCode?: string;
  city?: string;
  country?: string;
  sector?: string;
  companySize?: 'small' | 'medium' | 'large';
  taxId?: string;
  paymentTermsDays: number;
  paymentMethods: string[];
  creditLimit?: number;
  isActive: boolean;
  lastCommunicationDate?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

interface CustomerCreationAttributes
  extends Optional<
    CustomerAttributes,
    'id' | 'isActive' | 'paymentTermsDays' | 'paymentMethods' | 'createdAt' | 'updatedAt' | 'deletedAt'
  > {}

export class Customer extends Model<CustomerAttributes, CustomerCreationAttributes> implements CustomerAttributes {
  declare id: string;
  declare tenantId: string;
  declare name: string;
  declare email: string;
  declare phone?: string;
  declare address?: string;
  declare postalCode?: string;
  declare city?: string;
  declare country?: string;
  declare sector?: string;
  declare companySize?: 'small' | 'medium' | 'large';
  declare taxId?: string;
  declare paymentTermsDays: number;
  declare paymentMethods: string[];
  declare creditLimit?: number;
  declare isActive: boolean;
  declare lastCommunicationDate?: Date;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt?: Date;

  // Association properties
  declare readonly tenant?: Tenant;
}

Customer.init(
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
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING,
    },
    address: {
      type: DataTypes.STRING,
    },
    postalCode: {
      type: DataTypes.STRING,
      field: 'postal_code',
    },
    city: {
      type: DataTypes.STRING,
    },
    country: {
      type: DataTypes.STRING,
    },
    sector: {
      type: DataTypes.STRING,
    },
    companySize: {
      type: DataTypes.ENUM('small', 'medium', 'large'),
      field: 'company_size',
    },
    taxId: {
      type: DataTypes.STRING,
      field: 'tax_id',
    },
    paymentTermsDays: {
      type: DataTypes.INTEGER,
      defaultValue: 30,
      field: 'payment_terms_days',
    },
    paymentMethods: {
      type: DataTypes.JSON,
      defaultValue: ['transfer'],
      field: 'payment_methods',
    },
    creditLimit: {
      type: DataTypes.DECIMAL(12, 2),
      field: 'credit_limit',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active',
    },
    lastCommunicationDate: {
      type: DataTypes.DATE,
      field: 'last_communication_date',
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      field: 'updated_at',
    },
    deletedAt: {
      type: DataTypes.DATE,
      field: 'deleted_at',
    },
  },
  {
    sequelize,
    tableName: 'customers',
    timestamps: true,
    paranoid: true,
    indexes: [
      {
        fields: ['tenant_id', 'is_active'],
      },
      {
        fields: ['tenant_id', 'email'],
        unique: true,
        name: 'customers_tenant_email_unique',
      },
      {
        fields: ['sector'],
      },
      {
        fields: ['company_size'],
      },
    ],
  }
);
