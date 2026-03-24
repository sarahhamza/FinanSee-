import { DataTypes, QueryInterface } from 'sequelize';

export async function up(queryInterface: QueryInterface) {
  await queryInterface.createTable('invoice_items', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    invoiceId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'invoices',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    quoteItemId: {
      type: DataTypes.UUID,
      references: {
        model: 'quote_items',
        key: 'id',
      },
      onDelete: 'SET NULL',
    },
    productId: {
      type: DataTypes.UUID,
      references: {
        model: 'products',
        key: 'id',
      },
      onDelete: 'SET NULL',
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
  });

  await queryInterface.addIndex('invoice_items', ['invoiceId']);
  await queryInterface.addIndex('invoice_items', ['productId']);
  await queryInterface.addIndex('invoice_items', ['quoteItemId']);
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.dropTable('invoice_items');
}
