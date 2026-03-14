import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface ClientAttributes {
  id: string;
  tenantId: string;
  name: string;
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  siret?: string;
  vatNumber?: string;
  currency: string;
  paymentTermsDays: number;
  notes?: string;
  isActive: boolean;
  totalInvoiced: number;
  totalPaid: number;
  creditLimit?: number;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

interface ClientCreationAttributes
  extends Optional<ClientAttributes, 'id' | 'currency' | 'paymentTermsDays' | 'isActive' | 'totalInvoiced' | 'totalPaid'> {}

class Client extends Model<ClientAttributes, ClientCreationAttributes> implements ClientAttributes {
  declare id: string;
  declare tenantId: string;
  declare name: string;
  declare contactName?: string;
  declare email?: string;
  declare phone?: string;
  declare address?: string;
  declare siret?: string;
  declare vatNumber?: string;
  declare currency: string;
  declare paymentTermsDays: number;
  declare notes?: string;
  declare isActive: boolean;
  declare totalInvoiced: number;
  declare totalPaid: number;
  declare creditLimit?: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt?: Date;
}

Client.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'tenant_id',
      references: { model: 'tenants', key: 'id' },
      onDelete: 'CASCADE',
    },
    name: { type: DataTypes.STRING(255), allowNull: false },
    contactName: { type: DataTypes.STRING(255), field: 'contact_name' },
    email: { type: DataTypes.STRING(255), validate: { isEmail: true } },
    phone: { type: DataTypes.STRING(50) },
    address: { type: DataTypes.TEXT },
    siret: { type: DataTypes.STRING(20) },
    vatNumber: { type: DataTypes.STRING(50), field: 'vat_number' },
    currency: { type: DataTypes.STRING(3), defaultValue: 'EUR' },
    paymentTermsDays: { type: DataTypes.INTEGER, defaultValue: 30, field: 'payment_terms_days' },
    notes: { type: DataTypes.TEXT },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'is_active' },
    totalInvoiced: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0, field: 'total_invoiced' },
    totalPaid: { type: DataTypes.DECIMAL(15, 2), defaultValue: 0, field: 'total_paid' },
    creditLimit: { type: DataTypes.DECIMAL(15, 2), field: 'credit_limit' },
  },
  {
    sequelize,
    tableName: 'clients',
    modelName: 'Client',
    underscored: true,
    timestamps: true,
    paranoid: true,
  }
);

export { Client, ClientAttributes, ClientCreationAttributes };
