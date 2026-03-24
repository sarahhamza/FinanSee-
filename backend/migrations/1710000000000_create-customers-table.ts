import { QueryInterface, DataTypes } from 'sequelize';

export default {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable('customers', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      tenant_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'tenants',
          key: 'id',
        },
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      phone: {
        type: DataTypes.STRING,
      },
      address: {
        type: DataTypes.STRING,
      },
      postal_code: {
        type: DataTypes.STRING,
      },
      city: {
        type: DataTypes.STRING,
      },
      country: {
        type: DataTypes.STRING,
      },
      sector: {
        type: DataTypes.STRING,
      },
      company_size: {
        type: DataTypes.ENUM('small', 'medium', 'large'),
      },
      tax_id: {
        type: DataTypes.STRING,
      },
      payment_terms_days: {
        type: DataTypes.INTEGER,
        defaultValue: 30,
      },
      payment_methods: {
        type: DataTypes.JSON,
        defaultValue: ['transfer'],
      },
      credit_limit: {
        type: DataTypes.DECIMAL(12, 2),
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      last_communication_date: {
        type: DataTypes.DATE,
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      deleted_at: {
        type: DataTypes.DATE,
      },
    });

    await queryInterface.addIndex('customers', {
      fields: ['tenant_id', 'is_active'],
      name: 'customers_tenant_active_idx',
    });

    await queryInterface.addIndex('customers', {
      fields: ['tenant_id', 'email'],
      unique: true,
      name: 'customers_tenant_email_unique',
    });

    await queryInterface.addIndex('customers', {
      fields: ['sector'],
    });

    await queryInterface.addIndex('customers', {
      fields: ['company_size'],
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable('customers');
  },
};
