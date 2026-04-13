import { MigrationBuilder } from 'node-pg-migrate';

export async function up(pgm: MigrationBuilder): Promise<void> {
  // Create ENUM types
  pgm.createType('alert_level', ['low', 'medium', 'high', 'critical']);
  pgm.createType('alert_status', ['pending', 'reviewed', 'confirmed_duplicate', 'false_positive']);

  // Create table
  pgm.createTable('invoice_duplicate_alerts', {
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
    original_invoice_id: {
      type: 'uuid',
      notNull: true,
      references: 'invoices(id)',
      onDelete: 'CASCADE',
    },
    duplicate_invoice_id: {
      type: 'uuid',
      notNull: true,
      references: 'invoices(id)',
      onDelete: 'CASCADE',
    },
    similarity_score: {
      type: 'decimal(5,2)',
      notNull: true,
    },
    time_difference_minutes: {
      type: 'integer',
      notNull: true,
    },
    matched_fields: {
      type: 'jsonb',
      notNull: true,
      default: '[]',
    },
    alert_level: {
      type: 'alert_level',
      notNull: true,
      default: 'medium',
    },
    status: {
      type: 'alert_status',
      notNull: true,
      default: 'pending',
    },
    ai_analysis: {
      type: 'text',
      notNull: true,
    },
    reviewed_by: {
      type: 'uuid',
      references: 'users(id)',
      onDelete: 'SET NULL',
    },
    reviewed_at: {
      type: 'timestamp',
    },
    review_note: {
      type: 'text',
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
    },
  });

  // Create indexes
  pgm.createIndex('invoice_duplicate_alerts', 'tenant_id');
  pgm.createIndex('invoice_duplicate_alerts', 'status');
  pgm.createIndex('invoice_duplicate_alerts', 'alert_level');
  pgm.createIndex('invoice_duplicate_alerts', 'created_at');
  pgm.createIndex('invoice_duplicate_alerts', ['original_invoice_id', 'duplicate_invoice_id']);
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  // Drop table first
  pgm.dropTable('invoice_duplicate_alerts', { ifExists: true });

  // Drop ENUM types if they exist (using raw SQL for safety)
  pgm.sql(`DROP TYPE IF EXISTS "alert_status" CASCADE;`);
  pgm.sql(`DROP TYPE IF EXISTS "alert_level" CASCADE;`);
}
