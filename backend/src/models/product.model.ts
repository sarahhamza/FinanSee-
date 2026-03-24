import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import type { Tenant } from './tenant.model';

interface ProductAttributes {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  sku?: string;
  category: string;
  priceHT: number; // Price excluding tax
  priceTTC?: number; // Price including tax
  vatRate: number; // VAT percentage
  margin?: number; // Profit margin percentage
  quantity?: number; // Stock quantity (optional)
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

interface ProductCreationAttributes extends Optional<ProductAttributes, 'id' | 'isActive' | 'priceTTC'> {}

class Product extends Model<ProductAttributes, ProductCreationAttributes> implements ProductAttributes {
  declare id: string;
  declare tenantId: string;
  declare name: string;
  declare description?: string;
  declare sku?: string;
  declare category: string;
  declare priceHT: number;
  declare priceTTC?: number;
  declare vatRate: number;
  declare margin?: number;
  declare quantity?: number;
  declare isActive: boolean;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare readonly deletedAt?: Date;

  // Association properties
  declare readonly tenant?: Tenant;
}

Product.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'tenants',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    sku: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'sku',
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'category',
    },
    priceHT: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: 'price_ht',
    },
    priceTTC: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      field: 'price_ttc',
    },
    vatRate: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      field: 'vat_rate',
    },
    margin: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'margin',
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'quantity',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active',
    },
  },
  {
    sequelize,
    tableName: 'products',
    modelName: 'Product',
    underscored: true,
    timestamps: true,
    paranoid: true,
    indexes: [
      {
        fields: ['tenant_id', 'is_active'],
      },
      {
        fields: ['tenant_id', 'sku'],
        unique: true,
        name: 'products_tenant_sku_unique'
      },
    ],
  }
);

export { Product, ProductAttributes, ProductCreationAttributes };
