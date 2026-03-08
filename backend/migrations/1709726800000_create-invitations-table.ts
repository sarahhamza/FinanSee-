/* eslint-disable @typescript-eslint/naming-convention */

exports.shorthands = undefined;

exports.up = (pgm) => {
  // Create invitation status enum
  pgm.createType('invitation_status', ['pending', 'accepted', 'rejected', 'cancelled']);

  // Create invitations table
  pgm.createTable('invitations', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    email: {
      type: 'varchar(255)',
      notNull: true,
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
    token: {
      type: 'text',
      notNull: true,
    },
    invited_by: {
      type: 'uuid',
      notNull: true,
      references: 'users',
    },
    status: {
      type: 'invitation_status',
      notNull: true,
      default: 'pending',
    },
    expires_at: {
      type: 'timestamp',
      notNull: true,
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

  // Create indexes
  pgm.createIndex('invitations', 'email');
  pgm.createIndex('invitations', 'tenant_id');
  pgm.createIndex('invitations', 'token');
  pgm.createIndex('invitations', ['tenant_id', 'status']);
};

exports.down = (pgm) => {
  pgm.dropTable('invitations');
  pgm.dropType('invitation_status');
};
