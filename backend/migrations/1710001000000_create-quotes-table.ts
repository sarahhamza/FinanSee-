import { DataTypes, QueryInterface } from 'sequelize';

export async function up(queryInterface: QueryInterface) {
  await queryInterface.createTable('quotes', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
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
    customerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'customers',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    quoteNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: 'unique_quote_number_per_tenant',
    },
    status: {
      type: DataTypes.ENUM('draft', 'confirmed', 'sent', 'accepted', 'rejected', 'cancelled'),
      defaultValue: 'draft',
      allowNull: false,
    },
    issueDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    validUntilDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING,
      defaultValue: 'EUR',
    },
    totalHT: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    totalTTC: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
    },
    internalNotes: {
      type: DataTypes.TEXT,
    },
    sentAt: {
      type: DataTypes.DATE,
    },
    sentBy: {
      type: DataTypes.UUID,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'SET NULL',
    },
    convertedToInvoiceId: {
      type: DataTypes.UUID,
      references: {
        model: 'invoices',
        key: 'id',
      },
      onDelete: 'SET NULL',
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    updatedBy: {
      type: DataTypes.UUID,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'SET NULL',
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

  // Create indexes for better query performance
  await queryInterface.addIndex('quotes', ['tenantId']);
  await queryInterface.addIndex('quotes', ['customerId']);
  await queryInterface.addIndex('quotes', ['status']);
  await queryInterface.addIndex('quotes', ['issueDate']);
  await queryInterface.addIndex('quotes', ['tenantId', 'quoteNumber']);
  await queryInterface.addIndex('quotes', { fields: ['tenantId', 'status'], name: 'idx_tenant_status' });
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.dropTable('quotes');
}
