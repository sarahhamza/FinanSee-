export async function up(queryInterface: any, Sequelize: any) {
  await queryInterface.createTable('products', {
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
    description: {
      type: Sequelize.TEXT,
      allowNull: true,
    },
    sku: {
      type: Sequelize.STRING(100),
      allowNull: true,
      unique: true,
    },
    category: {
      type: Sequelize.STRING(100),
      allowNull: false,
    },
    price_ht: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
    },
    price_ttc: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    },
    vat_rate: {
      type: Sequelize.DECIMAL(5, 2),
      allowNull: false,
    },
    margin: {
      type: Sequelize.DECIMAL(5, 2),
      allowNull: true,
    },
    quantity: {
      type: Sequelize.INTEGER,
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

  await queryInterface.addIndex('products', ['tenant_id', 'is_active']);
  await queryInterface.addIndex('products', ['sku']);
}

export async function down(queryInterface: any) {
  await queryInterface.dropTable('products');
}
