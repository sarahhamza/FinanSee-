import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface TaxRateAttributes {
  id: string;
  tenantId: string;
  name: string;
  rate: number;
  isDefault: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface TaxRateCreationAttributes extends Optional<TaxRateAttributes, 'id' | 'isDefault'> {}

class TaxRate extends Model<TaxRateAttributes, TaxRateCreationAttributes> implements TaxRateAttributes {
  declare id: string;
  declare tenantId: string;
  declare name: string;
  declare rate: number;
  declare isDefault: boolean;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

TaxRate.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'tenant_id',
      references: {
        model: 'tenants',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    rate: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      validate: {
        min: 0,
        max: 100,
      },
    },
    isDefault: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_default',
    },
  },
  {
    sequelize,
    tableName: 'tax_rates',
    modelName: 'TaxRate',
    underscored: true,
    timestamps: true,
  }
);

export { TaxRate, TaxRateAttributes, TaxRateCreationAttributes };
