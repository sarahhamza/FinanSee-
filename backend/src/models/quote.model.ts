import { DataTypes, Model, Optional, HasManyGetAssociationsMixin, HasManyAddAssociationMixin, HasManyCountAssociationsMixin } from 'sequelize';
import { sequelize } from '../config/database';
import type { Tenant } from './tenant.model';
import type { Customer } from './customer.model';
import type { User } from './user.model';
import type { QuoteItem } from './quote-item.model';

export interface QuoteAttributes {
  id: string;
  tenantId: string;
  customerId: string;
  quoteNumber: string;
  status: 'draft' | 'confirmed' | 'sent' | 'accepted' | 'rejected' | 'cancelled';
  issueDate: Date;
  validUntilDate: Date;
  currency: string;
  totalHT: number;
  totalTTC: number;
  notes?: string;
  internalNotes?: string;
  sentAt?: Date;
  sentBy?: string;
  convertedToInvoiceId?: string;
  createdBy: string;
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

interface QuoteCreationAttributes
  extends Optional<
    QuoteAttributes,
    'id' | 'totalHT' | 'totalTTC' | 'currency' | 'createdAt' | 'updatedAt' | 'deletedAt'
  > {}

export class Quote extends Model<QuoteAttributes, QuoteCreationAttributes> implements QuoteAttributes {
  declare id: string;
  declare tenantId: string;
  declare customerId: string;
  declare quoteNumber: string;
  declare status: 'draft' | 'confirmed' | 'sent' | 'accepted' | 'rejected' | 'cancelled';
  declare issueDate: Date;
  declare validUntilDate: Date;
  declare currency: string;
  declare totalHT: number;
  declare totalTTC: number;
  declare notes?: string;
  declare internalNotes?: string;
  declare sentAt?: Date;
  declare sentBy?: string;
  declare convertedToInvoiceId?: string;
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

  // Quote Items associations
  declare getQuoteItems: HasManyGetAssociationsMixin<QuoteItem>;
  declare addQuoteItem: HasManyAddAssociationMixin<QuoteItem, string>;
  declare countQuoteItems: HasManyCountAssociationsMixin;
  declare readonly quoteItems?: QuoteItem[];
}

Quote.init(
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
    quoteNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: false,
    },
    status: {
      type: DataTypes.ENUM('draft', 'confirmed', 'sent', 'accepted', 'rejected', 'cancelled'),
      defaultValue: 'draft',
      allowNull: false,
    },
    issueDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    validUntilDate: {
      type: DataTypes.DATE,
      allowNull: false,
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
    notes: {
      type: DataTypes.TEXT,
    },
    internalNotes: {
      type: DataTypes.TEXT,
    },
    sentAt: {
      type: DataTypes.DATE,
    },
    sentBy: {
      type: DataTypes.UUID,
    },
    convertedToInvoiceId: {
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
    tableName: 'quotes',
    paranoid: true,
    timestamps: true,
  }
);

export default Quote;
