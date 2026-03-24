export async function up(queryInterface: any, Sequelize: any) {
  await queryInterface.createTable('suppliers', {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
    },
    tenant_id: {
      type: Sequelize.UUID,
      allowNull: false,
      references: {
        model: 'tenants',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    name: {
      type: Sequelize.STRING(255),
      allowNull: false,
    },
    email: {
      type: Sequelize.STRING(255),
      allowNull: true,
    },
    phone: {
      type: Sequelize.STRING(20),
      allowNull: true,
    },
    address: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    city: {
      type: Sequelize.STRING(100),
      allowNull: true,
    },
    postal_code: {
      type: Sequelize.STRING(20),
      allowNull: true,
    },
    country: {
      type: Sequelize.STRING(100),
      allowNull: true,
    },
    siret: {
      type: Sequelize.STRING(14),
      allowNull: true,
      unique: true,
    },
    category: {
      type: Sequelize.STRING(100),
      allowNull: false,
    },
    payment_terms_days: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    payment_methods: {
      type: Sequelize.STRING(255),
      allowNull: true,
    },
    evaluation_score: {
      type: Sequelize.DECIMAL(5, 2),
      allowNull: true,
    },
    is_active: {
      type: Sequelize.BOOLEAN,
      defaultValue: true,
    },
    created_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.NOW,
    },
    updated_at: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.NOW,
    },
    deleted_at: {
      type: Sequelize.DATE,
      allowNull: true,
    },
  });

  await queryInterface.addIndex('suppliers', ['tenant_id', 'is_active']);
  await queryInterface.addIndex('suppliers', ['siret']);
}

export async function down(queryInterface: any) {
  await queryInterface.dropTable('suppliers');
}
