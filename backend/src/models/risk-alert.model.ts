import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export type RiskAlertType =
  | 'PAYMENT_DELAY'
  | 'CASH_FLOW'
  | 'EXPENSE_ANOMALY'
  | 'INVOICE_ANOMALY'
  | 'PROFITABILITY'
  | 'OVERDUE_INVOICE';

export type RiskSeverity = 'low' | 'medium' | 'high' | 'critical';

interface RiskAlertAttributes {
  id: string;
  tenantId: string;
  type: RiskAlertType;
  severity: RiskSeverity;
  title: string;
  message: string;
  entityType?: 'invoice' | 'expense' | 'client' | 'general';
  entityId?: string;
  isRead: boolean;
  isDismissed: boolean;
  metadata?: object;
  detectedAt: Date;
  expiresAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface RiskAlertCreationAttributes
  extends Optional<RiskAlertAttributes, 'id' | 'isRead' | 'isDismissed' | 'detectedAt'> {}

class RiskAlert
  extends Model<RiskAlertAttributes, RiskAlertCreationAttributes>
  implements RiskAlertAttributes
{
  declare id: string;
  declare tenantId: string;
  declare type: RiskAlertType;
  declare severity: RiskSeverity;
  declare title: string;
  declare message: string;
  declare entityType?: 'invoice' | 'expense' | 'client' | 'general';
  declare entityId?: string;
  declare isRead: boolean;
  declare isDismissed: boolean;
  declare metadata?: object;
  declare detectedAt: Date;
  declare expiresAt?: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

RiskAlert.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'tenant_id',
      references: { model: 'tenants', key: 'id' },
      onDelete: 'CASCADE',
    },
    type: {
      type: DataTypes.ENUM(
        'PAYMENT_DELAY',
        'CASH_FLOW',
        'EXPENSE_ANOMALY',
        'INVOICE_ANOMALY',
        'PROFITABILITY',
        'OVERDUE_INVOICE'
      ),
      allowNull: false,
    },
    severity: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
      allowNull: false,
    },
    title: { type: DataTypes.STRING(255), allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    entityType: {
      type: DataTypes.ENUM('invoice', 'expense', 'client', 'general'),
      field: 'entity_type',
    },
    entityId: { type: DataTypes.UUID, field: 'entity_id' },
    isRead: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_read' },
    isDismissed: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_dismissed' },
    metadata: { type: DataTypes.JSONB },
    detectedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, field: 'detected_at' },
    expiresAt: { type: DataTypes.DATE, field: 'expires_at' },
  },
  {
    sequelize,
    tableName: 'risk_alerts',
    modelName: 'RiskAlert',
    underscored: true,
    timestamps: true,
  }
);

export { RiskAlert, RiskAlertAttributes, RiskAlertCreationAttributes };
