import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export type ExpenseStatus = 'pending' | 'validated' | 'rejected';

interface ExpenseAttributes {
  id: string;
  tenantId: string;
  categoryId?: string;
  description: string;
  amount: number;
  vatAmount: number;
  totalAmount: number;
  date: Date;
  paymentMethod?: string;
  vendor?: string;
  reference?: string;
  notes?: string;
  receiptUrl?: string;
  status: ExpenseStatus;
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

interface ExpenseCreationAttributes
  extends Optional<ExpenseAttributes, 'id' | 'vatAmount' | 'status'> {}

class Expense
  extends Model<ExpenseAttributes, ExpenseCreationAttributes>
  implements ExpenseAttributes
{
  declare id: string;
  declare tenantId: string;
  declare categoryId?: string;
  declare description: string;
  declare amount: number;
  declare vatAmount: number;
  declare totalAmount: number;
  declare date: Date;
  declare paymentMethod?: string;
  declare vendor?: string;
  declare reference?: string;
  declare notes?: string;
  declare receiptUrl?: string;
  declare status: ExpenseStatus;
  declare createdBy: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt?: Date;
}

Expense.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'tenant_id',
      references: { model: 'tenants', key: 'id' },
      onDelete: 'CASCADE',
    },
    categoryId: {
      type: DataTypes.UUID,
      field: 'category_id',
      references: { model: 'expense_categories', key: 'id' },
    },
    description: { type: DataTypes.TEXT, allowNull: false },
    amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    vatAmount: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0, field: 'vat_amount' },
    totalAmount: { type: DataTypes.DECIMAL(15, 2), allowNull: false, field: 'total_amount' },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    paymentMethod: { type: DataTypes.STRING(100), field: 'payment_method' },
    vendor: { type: DataTypes.STRING(255) },
    reference: { type: DataTypes.STRING(100) },
    notes: { type: DataTypes.TEXT },
    receiptUrl: { type: DataTypes.STRING(500), field: 'receipt_url' },
    status: {
      type: DataTypes.ENUM('pending', 'validated', 'rejected'),
      defaultValue: 'pending',
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'created_by',
      references: { model: 'users', key: 'id' },
    },
  },
  {
    sequelize,
    tableName: 'expenses',
    modelName: 'Expense',
    underscored: true,
    timestamps: true,
    paranoid: true,
  }
);

export { Expense, ExpenseAttributes, ExpenseCreationAttributes };
