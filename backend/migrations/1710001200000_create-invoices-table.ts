import { DataTypes, QueryInterface } from 'sequelize';

export async function up(queryInterface: QueryInterface) {
  await queryInterface.createTable('invoices', {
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
    invoiceNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: 'unique_invoice_number_per_tenant',
    },
    status: {
      type: DataTypes.ENUM('draft', 'confirmed', 'sent', 'paid', 'partially_paid', 'overdue', 'cancelled'),
      defaultValue: 'draft',
      allowNull: false,
    },
    issueDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    dueDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    paymentDeadlineDate: {
      type: DataTypes.DATE,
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
    amountPaid: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
    },
    notes: {
      type: DataTypes.TEXT,
    },
    internalNotes: {
      type: DataTypes.TEXT,
    },
    quoteId: {
      type: DataTypes.UUID,
      references: {
        model: 'quotes',
        key: 'id',
      },
      onDelete: 'SET NULL',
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

  // Create indexes
  await queryInterface.addIndex('invoices', ['tenantId']);
  await queryInterface.addIndex('invoices', ['customerId']);
  await queryInterface.addIndex('invoices', ['status']);
  await queryInterface.addIndex('invoices', ['issueDate']);
  await queryInterface.addIndex('invoices', ['dueDate']);
  await queryInterface.addIndex('invoices', ['tenantId', 'invoiceNumber']);
  await queryInterface.addIndex('invoices', { fields: ['tenantId', 'status'], name: 'idx_inv_tenant_status' });
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.dropTable('invoices');
}
