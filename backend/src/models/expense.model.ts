import {
  DataTypes,
  Model,
  Optional,
  BelongsToGetAssociationMixin,
  HasManyGetAssociationsMixin,
  HasManyAddAssociationMixin,
} from 'sequelize';
import { sequelize } from '../config/database';
import { Tenant } from './tenant.model';
import { ExpenseCategory } from './expense-category.model';
import { Supplier } from './supplier.model';
import { User } from './user.model';
import { ExpenseAttachment } from './expense-attachment.model';
import { ExpenseAnomaly } from './expense-anomaly.model';

export interface ExpenseAttributes {
  id: string;
  tenantId: string;
  categoryId: string;
  supplierId?: string;
  supplierName: string;
  amount: number;
  amountHT: number;
  vatRate: number;
  vatAmount: number;
  expenseDate: Date;
  description?: string;
  reference?: string;
  status: 'pending' | 'categorized' | 'validated' | 'rejected';
  hasAnomaly: boolean;
  anomalyType: 'supplier_outlier' | 'category_outlier' | 'duplicate' | 'none';
  anomalyScore: number;
  isFalsePositive: boolean;
  createdBy: string;
  validatedBy?: string;
  validatedAt?: Date;
  notes?: string;
  internalNotes?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

interface ExpenseCreationAttributes
  extends Optional<
    ExpenseAttributes,
    'id' | 'status' | 'hasAnomaly' | 'anomalyType' | 'anomalyScore' | 'isFalsePositive' | 'createdAt' | 'updatedAt' | 'deletedAt'
  > {}

export class Expense
  extends Model<ExpenseAttributes, ExpenseCreationAttributes>
  implements ExpenseAttributes
{
  declare id: string;
  declare tenantId: string;
  declare categoryId: string;
  declare supplierId?: string;
  declare supplierName: string;
  declare amount: number;
  declare amountHT: number;
  declare vatRate: number;
  declare vatAmount: number;
  declare expenseDate: Date;
  declare description?: string;
  declare reference?: string;
  declare status: 'pending' | 'categorized' | 'validated' | 'rejected';
  declare hasAnomaly: boolean;
  declare anomalyType: 'supplier_outlier' | 'category_outlier' | 'duplicate' | 'none';
  declare anomalyScore: number;
  declare isFalsePositive: boolean;
  declare createdBy: string;
  declare validatedBy?: string;
  declare validatedAt?: Date;
  declare notes?: string;
  declare internalNotes?: string;
  declare createdAt?: Date;
  declare updatedAt?: Date;
  declare deletedAt?: Date;

  // Associations
  declare getTenant: BelongsToGetAssociationMixin<Tenant>;
  declare getCategory: BelongsToGetAssociationMixin<ExpenseCategory>;
  declare getSupplier: BelongsToGetAssociationMixin<Supplier>;
  declare getCreatedByUser: BelongsToGetAssociationMixin<User>;
  declare getAttachments: HasManyGetAssociationsMixin<ExpenseAttachment>;
  declare addAttachments: HasManyAddAssociationMixin<ExpenseAttachment, string>;
  declare getAnomalies: HasManyGetAssociationsMixin<ExpenseAnomaly>;

  static associate() {
    Expense.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
    Expense.belongsTo(ExpenseCategory, { foreignKey: 'categoryId', as: 'category' });
    Expense.belongsTo(Supplier, { foreignKey: 'supplierId', as: 'supplier' });
    Expense.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
    Expense.belongsTo(User, { foreignKey: 'validatedBy', as: 'validator' });
    Expense.hasMany(ExpenseAttachment, { foreignKey: 'expenseId', as: 'attachments' });
    Expense.hasMany(ExpenseAnomaly, { foreignKey: 'expenseId', as: 'anomalies' });
  }
}

Expense.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    tenantId: DataTypes.UUID,
    categoryId: DataTypes.UUID,
    supplierId: DataTypes.UUID,
    supplierName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
    },
    amountHT: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
    },
    vatRate: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 20,
    },
    vatAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
    },
    expenseDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    description: DataTypes.TEXT,
    reference: DataTypes.STRING(255),
    status: {
      type: DataTypes.ENUM('pending', 'categorized', 'validated', 'rejected'),
      defaultValue: 'pending',
    },
    hasAnomaly: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    anomalyType: {
      type: DataTypes.ENUM('supplier_outlier', 'category_outlier', 'duplicate', 'none'),
      defaultValue: 'none',
    },
    anomalyScore: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0,
    },
    isFalsePositive: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    createdBy: DataTypes.UUID,
    validatedBy: DataTypes.UUID,
    validatedAt: DataTypes.DATE,
    notes: DataTypes.TEXT,
    internalNotes: DataTypes.TEXT,
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
    deletedAt: DataTypes.DATE,
  },
  {
    sequelize,
    modelName: 'Expense',
    tableName: 'expenses',
    timestamps: true,
    paranoid: true,
  }
);

export default Expense;
