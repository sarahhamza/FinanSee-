import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import type { Invoice } from './invoice.model';
import type { Product } from './product.model';
import type { QuoteItem } from './quote-item.model';

export interface InvoiceItemAttributes {
  id: string;
  invoiceId: string;
  quoteItemId?: string;
  productId?: string;
  description: string;
  quantity: number;
  unit: string;
  priceHT: number;
  vatRate: number;
  totalHT: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface InvoiceItemCreationAttributes
  extends Optional<InvoiceItemAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class InvoiceItem extends Model<InvoiceItemAttributes, InvoiceItemCreationAttributes>
  implements InvoiceItemAttributes {
  declare id: string;
  declare invoiceId: string;
  declare quoteItemId?: string;
  declare productId?: string;
  declare description: string;
  declare quantity: number;
  declare unit: string;
  declare priceHT: number;
  declare vatRate: number;
  declare totalHT: number;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  // Association properties
  declare readonly invoice?: Invoice;
  declare readonly product?: Product;
  declare readonly quoteItem?: QuoteItem;
}

InvoiceItem.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    invoiceId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'invoices',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    quoteItemId: {
      type: DataTypes.UUID,
    },
    productId: {
      type: DataTypes.UUID,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    unit: {
      type: DataTypes.STRING,
      defaultValue: 'unit',
    },
    priceHT: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    vatRate: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 20,
      allowNull: false,
    },
    totalHT: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'invoice_items',
    timestamps: true,
  }
);

export default InvoiceItem;
