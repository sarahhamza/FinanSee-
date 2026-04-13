import {
  DataTypes,
  Model,
  Optional,
  BelongsToGetAssociationMixin,
} from 'sequelize';
import { sequelize } from '../config/database';
import { Tenant } from './tenant.model';
import { Expense } from './expense.model';
import { Supplier } from './supplier.model';
import { ExpenseCategory } from './expense-category.model';
import { User } from './user.model';

export interface ExpenseAnomalyAttributes {
  id: string;
  tenantId: string;
  expenseId: string;
  type: 'supplier_outlier' | 'category_outlier' | 'unusual_timing' | 'duplicate_pattern';
  severity: 'low' | 'medium' | 'high' | 'critical';
  score: number;
  description: string;
  details?: any;
  supplierId?: string;
  categoryId?: string;
  status: 'flagged' | 'reviewed' | 'resolved' | 'ignored';
  isFalsePositive: boolean;
  reviewedBy?: string;
  reviewedAt?: Date;
  reviewComment?: string;
  detectedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

interface ExpenseAnomalyCreationAttributes
  extends Optional<
    ExpenseAnomalyAttributes,
    'id' | 'severity' | 'score' | 'status' | 'isFalsePositive' | 'detectedAt' | 'createdAt' | 'updatedAt' | 'deletedAt'
  > {}

export class ExpenseAnomaly
  extends Model<ExpenseAnomalyAttributes, ExpenseAnomalyCreationAttributes>
  implements ExpenseAnomalyAttributes
{
  declare id: string;
  declare tenantId: string;
  declare expenseId: string;
  declare type: 'supplier_outlier' | 'category_outlier' | 'unusual_timing' | 'duplicate_pattern';
  declare severity: 'low' | 'medium' | 'high' | 'critical';
  declare score: number;
  declare description: string;
  declare details?: any;
  declare supplierId?: string;
  declare categoryId?: string;
  declare status: 'flagged' | 'reviewed' | 'resolved' | 'ignored';
  declare isFalsePositive: boolean;
  declare reviewedBy?: string;
  declare reviewedAt?: Date;
  declare reviewComment?: string;
  declare detectedAt: Date;
  declare createdAt?: Date;
  declare updatedAt?: Date;
  declare deletedAt?: Date;

  // Associations
  declare getTenant: BelongsToGetAssociationMixin<Tenant>;
  declare getExpense: BelongsToGetAssociationMixin<Expense>;
  declare getSupplier: BelongsToGetAssociationMixin<Supplier>;
  declare getCategory: BelongsToGetAssociationMixin<ExpenseCategory>;
  declare getReviewer: BelongsToGetAssociationMixin<User>;

  static associate() {
    ExpenseAnomaly.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
    ExpenseAnomaly.belongsTo(Expense, { foreignKey: 'expenseId', as: 'expense' });
    ExpenseAnomaly.belongsTo(Supplier, { foreignKey: 'supplierId', as: 'supplier' });
    ExpenseAnomaly.belongsTo(ExpenseCategory, { foreignKey: 'categoryId', as: 'category' });
    ExpenseAnomaly.belongsTo(User, { foreignKey: 'reviewedBy', as: 'reviewer' });
  }
}

ExpenseAnomaly.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    tenantId: DataTypes.UUID,
    expenseId: DataTypes.UUID,
    type: {
      type: DataTypes.ENUM('supplier_outlier', 'category_outlier', 'unusual_timing', 'duplicate_pattern'),
      allowNull: false,
    },
    severity: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
      defaultValue: 'medium',
    },
    score: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0.5,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    details: {
      type: DataTypes.JSON,
      defaultValue: {},
    },
    supplierId: DataTypes.UUID,
    categoryId: DataTypes.UUID,
    status: {
      type: DataTypes.ENUM('flagged', 'reviewed', 'resolved', 'ignored'),
      defaultValue: 'flagged',
    },
    isFalsePositive: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    reviewedBy: DataTypes.UUID,
    reviewedAt: DataTypes.DATE,
    reviewComment: DataTypes.TEXT,
    detectedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
    deletedAt: DataTypes.DATE,
  },
  {
    sequelize,
    modelName: 'ExpenseAnomaly',
    tableName: 'expense_anomalies',
    timestamps: true,
    paranoid: true,
  }
);

export default ExpenseAnomaly;
