/* eslint-disable @typescript-eslint/naming-convention */

exports.shorthands = undefined;

exports.up = (pgm) => {
  // Create user_tenants junction table
  pgm.createTable('user_tenants', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    user_id: {
      type: 'uuid',
      notNull: true,
      references: 'users',
      onDelete: 'CASCADE',
    },
    tenant_id: {
      type: 'uuid',
      notNull: true,
      references: 'tenants',
      onDelete: 'CASCADE',
    },
    role_id: {
      type: 'uuid',
      notNull: true,
      references: 'roles',
    },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
    updated_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  });

  // Create unique constraint on user_id + tenant_id
  pgm.createConstraint('user_tenants', 'user_tenants_user_id_tenant_id_unique', {
    unique: ['user_id', 'tenant_id'],
  });

  // Create indexes for foreign keys
  pgm.createIndex('user_tenants', 'user_id');
  pgm.createIndex('user_tenants', 'tenant_id');
  pgm.createIndex('user_tenants', 'role_id');
};

exports.down = (pgm) => {
  pgm.dropTable('user_tenants');
};
