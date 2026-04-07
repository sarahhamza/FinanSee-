import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface InvoiceDuplicateAlertAttributes {
  id: string;
  tenantId: string;
  originalInvoiceId: string;
  duplicateInvoiceId: string;
  similarityScore: number;
  timeDifferenceMinutes: number;
  matchedFields: string[];
  alertLevel: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'reviewed' | 'confirmed_duplicate' | 'false_positive';
  aiAnalysis: string;
  aiExplanation?: any; // Full AI explanation object from Python service
  reviewedBy?: string;
  reviewedAt?: Date;
  reviewNote?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface InvoiceDuplicateAlertCreationAttributes
  extends Optional<
    InvoiceDuplicateAlertAttributes,
    'id' | 'status' | 'createdAt' | 'updatedAt' | 'reviewedBy' | 'reviewedAt' | 'reviewNote' | 'aiExplanation'
  > {}

export class InvoiceDuplicateAlert
  extends Model<InvoiceDuplicateAlertAttributes, InvoiceDuplicateAlertCreationAttributes>
  implements InvoiceDuplicateAlertAttributes
{
  declare id: string;
  declare tenantId: string;
  declare originalInvoiceId: string;
  declare duplicateInvoiceId: string;
  declare similarityScore: number;
  declare timeDifferenceMinutes: number;
  declare matchedFields: string[];
  declare alertLevel: 'low' | 'medium' | 'high' | 'critical';
  declare status: 'pending' | 'reviewed' | 'confirmed_duplicate' | 'false_positive';
  declare aiAnalysis: string;
  declare aiExplanation?: any;
  declare reviewedBy?: string;
  declare reviewedAt?: Date;
  declare reviewNote?: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

InvoiceDuplicateAlert.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    originalInvoiceId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'invoices', key: 'id' },
      onDelete: 'CASCADE',
    },
    duplicateInvoiceId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'invoices', key: 'id' },
      onDelete: 'CASCADE',
    },
    similarityScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
    },
    timeDifferenceMinutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    matchedFields: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    alertLevel: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
      allowNull: false,
      defaultValue: 'medium',
    },
    status: {
      type: DataTypes.ENUM('pending', 'reviewed', 'confirmed_duplicate', 'false_positive'),
      allowNull: false,
      defaultValue: 'pending',
    },
    aiAnalysis: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    aiExplanation: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: null,
    },
    reviewedBy: {
      type: DataTypes.UUID,
    },
    reviewedAt: {
      type: DataTypes.DATE,
    },
    reviewNote: {
      type: DataTypes.TEXT,
    },
  },
  {
    sequelize,
    tableName: 'invoice_duplicate_alerts',
    timestamps: true,
    underscored: true,
    paranoid: true,
  }
);

export default InvoiceDuplicateAlert;
