import {
  DataTypes,
  Model,
  Optional,
  HasManyGetAssociationsMixin,
  HasManyAddAssociationMixin,
  BelongsToGetAssociationMixin,
} from 'sequelize';
import { sequelize } from '../config/database';
import { Tenant } from './tenant.model';
import { User } from './user.model';
import { Expense } from './expense.model';

export interface ExpenseCategoryAttributes {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  color: string;
  icon?: string;
  isDefault: boolean;
  createdBy: string;
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

interface ExpenseCategoryCreationAttributes
  extends Optional<
    ExpenseCategoryAttributes,
    'id' | 'color' | 'isDefault' | 'createdAt' | 'updatedAt' | 'deletedAt'
  > {}

export class ExpenseCategory
  extends Model<ExpenseCategoryAttributes, ExpenseCategoryCreationAttributes>
  implements ExpenseCategoryAttributes
{
  declare id: string;
  declare tenantId: string;
  declare name: string;
  declare description?: string;
  declare color: string;
  declare icon?: string;
  declare isDefault: boolean;
  declare createdBy: string;
  declare updatedBy?: string;
  declare createdAt?: Date;
  declare updatedAt?: Date;
  declare deletedAt?: Date;

  // Associations
  declare getTenant: BelongsToGetAssociationMixin<Tenant>;
  declare getCreatedByUser: BelongsToGetAssociationMixin<User>;
  declare getExpenses: HasManyGetAssociationsMixin<Expense>;
  declare addExpenses: HasManyAddAssociationMixin<Expense, string>;

  static associate() {
    ExpenseCategory.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
    ExpenseCategory.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
    ExpenseCategory.hasMany(Expense, { foreignKey: 'categoryId', as: 'expenses' });
  }
}

ExpenseCategory.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    tenantId: DataTypes.UUID,
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: DataTypes.TEXT,
    color: {
      type: DataTypes.STRING(7),
      defaultValue: '#3B82F6',
    },
    icon: DataTypes.STRING(50),
    isDefault: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    createdBy: DataTypes.UUID,
    updatedBy: DataTypes.UUID,
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
    deletedAt: DataTypes.DATE,
  },
  {
    sequelize,
    modelName: 'ExpenseCategory',
    tableName: 'expense_categories',
    timestamps: true,
    paranoid: true,
  }
);

export default ExpenseCategory;
