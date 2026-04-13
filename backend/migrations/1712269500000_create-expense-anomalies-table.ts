import { DataTypes, QueryInterface } from 'sequelize';

export async function up(queryInterface: QueryInterface) {
  await queryInterface.createTable('expense_anomalies', {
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
    expenseId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'expenses',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    type: {
      type: DataTypes.ENUM('supplier_outlier', 'category_outlier', 'unusual_timing', 'duplicate_pattern'),
      allowNull: false,
    },
    severity: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
      defaultValue: 'medium',
    },
    score: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0.5,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    details: {
      type: DataTypes.JSON,
      defaultValue: {},
    },
    supplierId: {
      type: DataTypes.UUID,
      references: {
        model: 'suppliers',
        key: 'id',
      },
    },
    categoryId: {
      type: DataTypes.UUID,
      references: {
        model: 'expense_categories',
        key: 'id',
      },
    },
    status: {
      type: DataTypes.ENUM('flagged', 'reviewed', 'resolved', 'ignored'),
      defaultValue: 'flagged',
    },
    isFalsePositive: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    reviewedBy: {
      type: DataTypes.UUID,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    reviewedAt: {
      type: DataTypes.DATE,
    },
    reviewComment: {
      type: DataTypes.TEXT,
    },
    detectedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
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

  // Index pour dashboard anomalies
  await queryInterface.addIndex('expense_anomalies', ['tenantId', 'status']);
  await queryInterface.addIndex('expense_anomalies', ['tenantId', 'type']);
  await queryInterface.addIndex('expense_anomalies', ['severity', 'isFalsePositive']);
  await queryInterface.addIndex('expense_anomalies', ['detectedAt']);
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.dropTable('expense_anomalies');
}
