import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import type { Tenant } from './tenant.model';

interface BankAccountAttributes {
  id: string;
  tenantId: string;
  bankName: string;
  bankIban: string;
  bankBic: string;
  accountHolder: string;
  accountNumber: string;
  routingNumber?: string;
  swiftCode?: string;
  logoUrl?: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

interface BankAccountCreationAttributes
  extends Optional<
    BankAccountAttributes,
    'id' | 'isDefault' | 'isActive' | 'createdAt' | 'updatedAt' | 'deletedAt'
  > {}

export class BankAccount extends Model<BankAccountAttributes, BankAccountCreationAttributes> implements BankAccountAttributes {
  declare id: string;
  declare tenantId: string;
  declare bankName: string;
  declare bankIban: string;
  declare bankBic: string;
  declare accountHolder: string;
  declare accountNumber: string;
  declare routingNumber?: string;
  declare swiftCode?: string;
  declare logoUrl?: string;
  declare isDefault: boolean;
  declare isActive: boolean;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt?: Date;

  // Association properties
  declare readonly tenant?: Tenant;
}

BankAccount.init(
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
    bankName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'bank_name',
    },
    bankIban: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'bank_iban',
      validate: {
        len: [15, 34],
      },
    },
    bankBic: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'bank_bic',
      validate: {
        len: [7, 11],
      },
    },
    accountHolder: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'account_holder',
    },
    accountNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'account_number',
    },
    routingNumber: {
      type: DataTypes.STRING,
      field: 'routing_number',
    },
    swiftCode: {
      type: DataTypes.STRING,
      field: 'swift_code',
    },
    logoUrl: {
      type: DataTypes.STRING,
      field: 'logo_url',
    },
    isDefault: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_default',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active',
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
    tableName: 'bank_accounts',
    paranoid: true,
    timestamps: true,
  }
);

export default BankAccount;
