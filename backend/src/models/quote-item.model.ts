import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import type { Quote } from './quote.model';
import type { Product } from './product.model';

export interface QuoteItemAttributes {
  id: string;
  quoteId: string;
  productId?: string;
  description: string;
  quantity: number;
  unit: string;
  priceHT: number;
  vatRate: number;
  totalHT: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface QuoteItemCreationAttributes
  extends Optional<QuoteItemAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class QuoteItem extends Model<QuoteItemAttributes, QuoteItemCreationAttributes> implements QuoteItemAttributes {
  declare id: string;
  declare quoteId: string;
  declare productId?: string;
  declare description: string;
  declare quantity: number;
  declare unit: string;
  declare priceHT: number;
  declare vatRate: number;
  declare totalHT: number;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  // Association properties
  declare readonly quote?: Quote;
  declare readonly product?: Product;
}

QuoteItem.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    quoteId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'quotes',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    productId: {
      type: DataTypes.UUID,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    unit: {
      type: DataTypes.STRING,
      defaultValue: 'unit',
    },
    priceHT: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    vatRate: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 20,
      allowNull: false,
    },
    totalHT: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'quote_items',
    timestamps: true,
  }
);

export default QuoteItem;
