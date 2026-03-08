/* eslint-disable @typescript-eslint/naming-convention */

exports.shorthands = undefined;

exports.up = (pgm) => {
  // Create join request status enum
  pgm.createType('join_request_status', ['pending', 'approved', 'rejected', 'cancelled']);

  // Create tenant_join_requests table
  pgm.createTable('tenant_join_requests', {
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
    requested_role_id: {
      type: 'uuid',
      notNull: true,
      references: 'roles',
    },
    message: {
      type: 'text',
      notNull: false,
    },
    status: {
      type: 'join_request_status',
      notNull: true,
      default: 'pending',
    },
    reviewed_by: {
      type: 'uuid',
      notNull: false,
      references: 'users',
    },
    reviewed_at: {
      type: 'timestamp',
      notNull: false,
    },
    rejection_reason: {
      type: 'text',
      notNull: false,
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

  // Create indexes for performance
  pgm.createIndex('tenant_join_requests', ['user_id', 'tenant_id']);
  pgm.createIndex('tenant_join_requests', ['tenant_id', 'status']);
  pgm.createIndex('tenant_join_requests', ['user_id', 'status']);
};

exports.down = (pgm) => {
  pgm.dropTable('tenant_join_requests');
  pgm.dropType('join_request_status');
};
