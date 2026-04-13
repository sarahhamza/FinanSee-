import {
  DataTypes,
  Model,
  Optional,
  BelongsToGetAssociationMixin,
} from 'sequelize';
import { sequelize } from '../config/database';
import { Expense } from './expense.model';
import { Tenant } from './tenant.model';
import { User } from './user.model';

export interface ExpenseAttachmentAttributes {
  id: string;
  expenseId: string;
  tenantId: string;
  fileName: string;
  mimeType: string;
  size: number;
  storagePath: string;
  storageType: 'local' | 's3' | 'azure';
  url?: string;
  uploadedBy: string;
  uploadedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

interface ExpenseAttachmentCreationAttributes
  extends Optional<
    ExpenseAttachmentAttributes,
    'id' | 'storageType' | 'uploadedAt' | 'createdAt' | 'updatedAt' | 'deletedAt'
  > {}

export class ExpenseAttachment
  extends Model<ExpenseAttachmentAttributes, ExpenseAttachmentCreationAttributes>
  implements ExpenseAttachmentAttributes
{
  declare id: string;
  declare expenseId: string;
  declare tenantId: string;
  declare fileName: string;
  declare mimeType: string;
  declare size: number;
  declare storagePath: string;
  declare storageType: 'local' | 's3' | 'azure';
  declare url?: string;
  declare uploadedBy: string;
  declare uploadedAt: Date;
  declare createdAt?: Date;
  declare updatedAt?: Date;
  declare deletedAt?: Date;

  // Associations
  declare getExpense: BelongsToGetAssociationMixin<Expense>;
  declare getTenant: BelongsToGetAssociationMixin<Tenant>;
  declare getUploader: BelongsToGetAssociationMixin<User>;

  static associate() {
    ExpenseAttachment.belongsTo(Expense, { foreignKey: 'expenseId', as: 'expense' });
    ExpenseAttachment.belongsTo(Tenant, { foreignKey: 'tenantId', as: 'tenant' });
    ExpenseAttachment.belongsTo(User, { foreignKey: 'uploadedBy', as: 'uploader' });
  }
}

ExpenseAttachment.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    expenseId: DataTypes.UUID,
    tenantId: DataTypes.UUID,
    fileName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    mimeType: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    size: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    storagePath: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    storageType: {
      type: DataTypes.ENUM('local', 's3', 'azure'),
      defaultValue: 'local',
    },
    url: DataTypes.TEXT,
    uploadedBy: DataTypes.UUID,
    uploadedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
    deletedAt: DataTypes.DATE,
  },
  {
    sequelize,
    modelName: 'ExpenseAttachment',
    tableName: 'expense_attachments',
    timestamps: true,
    paranoid: true,
  }
);

export default ExpenseAttachment;
