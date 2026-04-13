import { MigrationBuilder } from 'node-pg-migrate';

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable('bank_accounts', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },

    tenant_id: {
      type: 'uuid',
      notNull: true,
      references: '"tenants"(id)',
      onDelete: 'CASCADE',
    },

    bank_name: {
      type: 'text',
      notNull: true,
    },

    bank_iban: {
      type: 'text',
      notNull: true,
    },

    bank_bic: {
      type: 'text',
      notNull: true,
    },

    account_holder: {
      type: 'text',
      notNull: true,
    },

    account_number: {
      type: 'text',
      notNull: true,
    },

    routing_number: {
      type: 'text',
      notNull: false,
    },

    swift_code: {
      type: 'text',
      notNull: false,
    },

    logo_url: {
      type: 'text',
      notNull: false,
    },

    is_default: {
      type: 'boolean',
      notNull: true,
      default: false,
    },

    is_active: {
      type: 'boolean',
      notNull: true,
      default: true,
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

    deleted_at: {
      type: 'timestamp',
      notNull: false,
    },
  });

  pgm.createIndex('bank_accounts', ['tenant_id']);
  pgm.createIndex('bank_accounts', ['bank_iban']);
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable('bank_accounts');
}