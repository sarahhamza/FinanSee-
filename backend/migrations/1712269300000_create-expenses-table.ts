import { DataTypes, QueryInterface } from 'sequelize';

export async function up(queryInterface: QueryInterface) {
  await queryInterface.createTable('expenses', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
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
    categoryId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'expense_categories',
        key: 'id',
      },
    },
    supplierId: {
      type: DataTypes.UUID,
      references: {
        model: 'suppliers',
        key: 'id',
      },
    },
    supplierName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
    },
    amountHT: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
    },
    vatRate: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 20,
    },
    vatAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
    },
    expenseDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
    reference: {
      type: DataTypes.STRING(255),
    },
    status: {
      type: DataTypes.ENUM('pending', 'categorized', 'validated', 'rejected'),
      defaultValue: 'pending',
    },
    hasAnomaly: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    anomalyType: {
      type: DataTypes.ENUM('supplier_outlier', 'category_outlier', 'duplicate', 'none'),
      defaultValue: 'none',
    },
    anomalyScore: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0,
    },
    isFalsePositive: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    validatedBy: {
      type: DataTypes.UUID,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    validatedAt: {
      type: DataTypes.DATE,
    },
    notes: {
      type: DataTypes.TEXT,
    },
    internalNotes: {
      type: DataTypes.TEXT,
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    deletedAt: {
      type: DataTypes.DATE,
    },
  });

  // Indices de performance
  await queryInterface.addIndex('expenses', ['tenantId', 'expenseDate']);
  await queryInterface.addIndex('expenses', ['tenantId', 'categoryId']);
  await queryInterface.addIndex('expenses', ['tenantId', 'supplierId']);
  await queryInterface.addIndex('expenses', ['hasAnomaly', 'isFalsePositive']);
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.dropTable('expenses');
}
