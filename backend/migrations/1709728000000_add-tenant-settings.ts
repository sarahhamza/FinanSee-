import { MigrationBuilder, ColumnDefinitions } from 'node-pg-migrate';

export const shorthands: ColumnDefinitions | undefined = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  // Add invoice settings to tenants table
  pgm.addColumns('tenants', {
    invoice_prefix: {
      type: 'varchar(10)',
      notNull: false,
      default: 'INV',
    },
    invoice_next_number: {
      type: 'integer',
      notNull: false,
      default: 1,
    },
    invoice_footer: {
      type: 'text',
      notNull: false,
    },
    payment_terms_days: {
      type: 'integer',
      notNull: false,
      default: 30,
    },
    bank_name: {
      type: 'varchar(255)',
      notNull: false,
    },
    bank_iban: {
      type: 'varchar(34)',
      notNull: false,
    },
    bank_bic: {
      type: 'varchar(11)',
      notNull: false,
    },
  });

  // Create tax_rates table forcompany-specific tax configurations
  pgm.createTable('tax_rates', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    tenant_id: {
      type: 'uuid',
      notNull: true,
      references: 'tenants(id)',
      onDelete: 'CASCADE',
    },
    name: {
      type: 'varchar(100)',
      notNull: true,
    },
    rate: {
      type: 'decimal(5,2)',
      notNull: true,
    },
    is_default: {
      type: 'boolean',
      notNull: true,
      default: false,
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
  pgm.createIndex('tax_rates', 'tenant_id');
  pgm.createIndex('tax_rates', ['tenant_id', 'is_default']);

  // Create custom_roles table for tenant-specific roles (US-22)
  pgm.createTable('custom_roles', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    tenant_id: {
      type: 'uuid',
      notNull: true,
      references: 'tenants(id)',
      onDelete: 'CASCADE',
    },
    name: {
      type: 'varchar(100)',
      notNull: true,
    },
    description: {
      type: 'text',
      notNull: false,
    },
    permissions: {
      type: 'jsonb',
      notNull: true,
      default: '{}',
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

  // Create unique constraint on tenant_id + name
  pgm.createConstraint('custom_roles', 'custom_roles_tenant_name_unique', {
    unique: ['tenant_id', 'name'],
  });

  // Create index
  pgm.createIndex('custom_roles', 'tenant_id');

  // Add custom_role_id to user_tenants table
  pgm.addColumn('user_tenants', {
    custom_role_id: {
      type: 'uuid',
      notNull: false,
      references: 'custom_roles(id)',
      onDelete: 'SET NULL',
    },
  });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  // Remove custom_role_id from user_tenants
  pgm.dropColumn('user_tenants', 'custom_role_id');

  // Drop custom_roles table
  pgm.dropTable('custom_roles');

  // Drop tax_rates table
  pgm.dropTable('tax_rates');

  // Remove invoice settings columns from tenants
  pgm.dropColumns('tenants', [
    'invoice_prefix',
    'invoice_next_number',
    'invoice_footer',
    'payment_terms_days',
    'bank_name',
    'bank_iban',
    'bank_bic',
  ]);
}
