import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface InvoiceItemAttributes {
  id: string;
  invoiceId: string;
  description: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
  vatAmount: number;
  subtotal: number;
  total: number;
  unit?: string;
  sortOrder: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface InvoiceItemCreationAttributes
  extends Optional<InvoiceItemAttributes, 'id' | 'sortOrder'> {}

class InvoiceItem
  extends Model<InvoiceItemAttributes, InvoiceItemCreationAttributes>
  implements InvoiceItemAttributes
{
  declare id: string;
  declare invoiceId: string;
  declare description: string;
  declare quantity: number;
  declare unitPrice: number;
  declare vatRate: number;
  declare vatAmount: number;
  declare subtotal: number;
  declare total: number;
  declare unit?: string;
  declare sortOrder: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

InvoiceItem.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    invoiceId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'invoice_id',
      references: { model: 'invoices', key: 'id' },
      onDelete: 'CASCADE',
    },
    description: { type: DataTypes.TEXT, allowNull: false },
    quantity: { type: DataTypes.DECIMAL(10, 3), allowNull: false, defaultValue: 1 },
    unitPrice: { type: DataTypes.DECIMAL(15, 2), allowNull: false, field: 'unit_price' },
    vatRate: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 20, field: 'vat_rate' },
    vatAmount: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0, field: 'vat_amount' },
    subtotal: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
    total: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
    unit: { type: DataTypes.STRING(50) },
    sortOrder: { type: DataTypes.INTEGER, defaultValue: 0, field: 'sort_order' },
  },
  {
    sequelize,
    tableName: 'invoice_items',
    modelName: 'InvoiceItem',
    underscored: true,
    timestamps: true,
  }
);

export { InvoiceItem, InvoiceItemAttributes, InvoiceItemCreationAttributes };
