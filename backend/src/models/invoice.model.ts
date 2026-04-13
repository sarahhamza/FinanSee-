import { DataTypes, Model, Optional, HasManyGetAssociationsMixin, HasManyAddAssociationMixin } from 'sequelize';
import { sequelize } from '../config/database';
import type { Tenant } from './tenant.model';
import type { Customer } from './customer.model';
import type { User } from './user.model';
import type { Quote } from './quote.model';
import type { InvoiceItem } from './invoice-item.model';
import type { BankAccount } from './bank-account.model';

export interface InvoiceAttributes {
  id: string;
  tenantId: string;
  customerId: string;
  invoiceNumber: string;
  status: 'draft' | 'confirmed' | 'sent' | 'paid' | 'partially_paid' | 'overdue' | 'cancelled';
  issueDate: Date;
  dueDate: Date;
  paymentDeadlineDate?: Date;
  currency: string;
  totalHT: number;
  totalTTC: number;
  amountPaid: number;
  notes?: string;
  internalNotes?: string;
  quoteId?: string;
  bankAccountId?: string;
  sentAt?: Date;
  sentBy?: string;
  createdBy: string;
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

interface InvoiceCreationAttributes
  extends Optional<
    InvoiceAttributes,
    'id' | 'amountPaid' | 'currency' | 'totalHT' | 'totalTTC' | 'createdAt' | 'updatedAt' | 'deletedAt'
  > {}

export class Invoice extends Model<InvoiceAttributes, InvoiceCreationAttributes> implements InvoiceAttributes {
  declare id: string;
  declare tenantId: string;
  declare customerId: string;
  declare invoiceNumber: string;
  declare status: 'draft' | 'confirmed' | 'sent' | 'paid' | 'partially_paid' | 'overdue' | 'cancelled';
  declare issueDate: Date;
  declare dueDate: Date;
  declare paymentDeadlineDate?: Date;
  declare currency: string;
  declare totalHT: number;
  declare totalTTC: number;
  declare amountPaid: number;
  declare notes?: string;
  declare internalNotes?: string;
  declare quoteId?: string;
  declare bankAccountId?: string;
  declare sentAt?: Date;
  declare sentBy?: string;
  declare createdBy: string;
  declare updatedBy?: string;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt?: Date;

  // Association declarations
  declare readonly tenant?: Tenant;
  declare readonly customer?: Customer;
  declare readonly createdByUser?: User;
  declare readonly updatedByUser?: User;
  declare readonly sentByUser?: User;
  declare readonly quote?: Quote;
  declare readonly bankAccount?: BankAccount;

  // Invoice Items associations
  declare getInvoiceItems: HasManyGetAssociationsMixin<InvoiceItem>;
  declare addInvoiceItem: HasManyAddAssociationMixin<InvoiceItem, string>;
  declare readonly invoiceItems?: InvoiceItem[];
}

Invoice.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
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
    customerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'customers',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    invoiceNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: false,
    },
    status: {
      type: DataTypes.ENUM('draft', 'confirmed', 'sent', 'paid', 'partially_paid', 'overdue', 'cancelled'),
      defaultValue: 'draft',
      allowNull: false,
    },
    issueDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    dueDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    paymentDeadlineDate: {
      type: DataTypes.DATE,
    },
    currency: {
      type: DataTypes.STRING,
      defaultValue: 'EUR',
    },
    totalHT: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    totalTTC: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    amountPaid: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
    },
    notes: {
      type: DataTypes.TEXT,
    },
    internalNotes: {
      type: DataTypes.TEXT,
    },
    quoteId: {
      type: DataTypes.UUID,
    },
    bankAccountId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'bank_account_id',
      references: {
        model: 'bank_accounts',
        key: 'id',
      },
      onDelete: 'SET NULL',
    },
    sentAt: {
      type: DataTypes.DATE,
    },
    sentBy: {
      type: DataTypes.UUID,
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    updatedBy: {
      type: DataTypes.UUID,
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    deletedAt: {
      type: DataTypes.DATE,
    },
  },
  {
    sequelize,
    tableName: 'invoices',
    paranoid: true,
    timestamps: true,
  }
);

export default Invoice;
