import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface ExpenseCategoryAttributes {
  id: string;
  tenantId?: string;
  name: string;
  color?: string;
  icon?: string;
  isSystem: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ExpenseCategoryCreationAttributes
  extends Optional<ExpenseCategoryAttributes, 'id' | 'isSystem'> {}

class ExpenseCategory
  extends Model<ExpenseCategoryAttributes, ExpenseCategoryCreationAttributes>
  implements ExpenseCategoryAttributes
{
  declare id: string;
  declare tenantId?: string;
  declare name: string;
  declare color?: string;
  declare icon?: string;
  declare isSystem: boolean;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

ExpenseCategory.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: {
      type: DataTypes.UUID,
      field: 'tenant_id',
      references: { model: 'tenants', key: 'id' },
      onDelete: 'CASCADE',
    },
    name: { type: DataTypes.STRING(100), allowNull: false },
    color: { type: DataTypes.STRING(7) },
    icon: { type: DataTypes.STRING(50) },
    isSystem: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_system' },
  },
  {
    sequelize,
    tableName: 'expense_categories',
    modelName: 'ExpenseCategory',
    underscored: true,
    timestamps: true,
  }
);

export { ExpenseCategory, ExpenseCategoryAttributes, ExpenseCategoryCreationAttributes };
