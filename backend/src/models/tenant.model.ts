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
  // Invoice settings (US-15)
  invoicePrefix?: string;
  invoiceNextNumber?: number;
  invoiceFooter?: string;
  paymentTermsDays?: number;
  bankName?: string;
  bankIban?: string;
  bankBic?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

interface TenantCreationAttributes extends Optional<TenantAttributes, 'id' | 'defaultVatRate' | 'currency'> {}

class Tenant extends Model<TenantAttributes, TenantCreationAttributes> implements TenantAttributes {
  declare id: string;
  declare name: string;
  declare slug: string;
  declare siret?: string;
  declare address?: string;
  declare phone?: string;
  declare email?: string;
  declare logoUrl?: string;
  declare defaultVatRate: number;
  declare currency: string;
  // Invoice settings
  declare invoicePrefix?: string;
  declare invoiceNextNumber?: number;
  declare invoiceFooter?: string;
  declare paymentTermsDays?: number;
  declare bankName?: string;
  declare bankIban?: string;
  declare bankBic?: string;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt?: Date;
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
      field: 'default_vat_rate',
    },
    currency: {
      type: DataTypes.STRING(3),
      defaultValue: 'EUR',
    },
    invoicePrefix: {
      type: DataTypes.STRING(10),
      allowNull: true,
      defaultValue: 'INV',
      field: 'invoice_prefix',
    },
    invoiceNextNumber: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 1,
      field: 'invoice_next_number',
    },
    invoiceFooter: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'invoice_footer',
    },
    paymentTermsDays: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 30,
      field: 'payment_terms_days',
    },
    bankName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'bank_name',
    },
    bankIban: {
      type: DataTypes.STRING(34),
      allowNull: true,
      field: 'bank_iban',
    },
    bankBic: {
      type: DataTypes.STRING(11),
      allowNull: true,
      field: 'bank_bic',
    },
  },
  {
    sequelize,
    tableName: 'tenants',
    modelName: 'Tenant',
    underscored: true,
    timestamps: true,
    paranoid: true,
  }
);

export { Tenant, TenantAttributes, TenantCreationAttributes };
