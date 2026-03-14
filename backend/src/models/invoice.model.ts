import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export type InvoiceStatus = 'draft' | 'sent' | 'pending' | 'paid' | 'overdue' | 'cancelled' | 'partial';

interface InvoiceAttributes {
  id: string;
  tenantId: string;
  clientId: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  issueDate: Date;
  dueDate: Date;
  subtotal: number;
  totalVat: number;
  total: number;
  discount: number;
  notes?: string;
  termsAndConditions?: string;
  paymentMethod?: string;
  paidAmount: number;
  paidAt?: Date;
  sentAt?: Date;
  cancelledAt?: Date;
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

interface InvoiceCreationAttributes
  extends Optional<InvoiceAttributes, 'id' | 'paidAmount' | 'discount'> {}

class Invoice extends Model<InvoiceAttributes, InvoiceCreationAttributes> implements InvoiceAttributes {
  declare id: string;
  declare tenantId: string;
  declare clientId: string;
  declare invoiceNumber: string;
  declare status: InvoiceStatus;
  declare issueDate: Date;
  declare dueDate: Date;
  declare subtotal: number;
  declare totalVat: number;
  declare total: number;
  declare discount: number;
  declare notes?: string;
  declare termsAndConditions?: string;
  declare paymentMethod?: string;
  declare paidAmount: number;
  declare paidAt?: Date;
  declare sentAt?: Date;
  declare cancelledAt?: Date;
  declare createdBy: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt?: Date;
}

Invoice.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'tenant_id',
      references: { model: 'tenants', key: 'id' },
      onDelete: 'CASCADE',
    },
    clientId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'client_id',
      references: { model: 'clients', key: 'id' },
    },
    invoiceNumber: { type: DataTypes.STRING(50), allowNull: false, field: 'invoice_number' },
    status: {
      type: DataTypes.ENUM('draft', 'sent', 'pending', 'paid', 'overdue', 'cancelled', 'partial'),
      allowNull: false,
      defaultValue: 'draft',
    },
    issueDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'issue_date' },
    dueDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'due_date' },
    subtotal: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
    totalVat: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0, field: 'total_vat' },
    total: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
    discount: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0 },
    notes: { type: DataTypes.TEXT },
    termsAndConditions: { type: DataTypes.TEXT, field: 'terms_and_conditions' },
    paymentMethod: { type: DataTypes.STRING(100), field: 'payment_method' },
    paidAmount: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0, field: 'paid_amount' },
    paidAt: { type: DataTypes.DATE, field: 'paid_at' },
    sentAt: { type: DataTypes.DATE, field: 'sent_at' },
    cancelledAt: { type: DataTypes.DATE, field: 'cancelled_at' },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'created_by',
      references: { model: 'users', key: 'id' },
    },
  },
  {
    sequelize,
    tableName: 'invoices',
    modelName: 'Invoice',
    underscored: true,
    timestamps: true,
    paranoid: true,
    indexes: [{ unique: true, fields: ['tenant_id', 'invoice_number'] }],
  }
);

export { Invoice, InvoiceAttributes, InvoiceCreationAttributes };
