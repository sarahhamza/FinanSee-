import { MigrationBuilder } from 'node-pg-migrate';

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.addColumn('invoices', {
    bank_account_id: {
      type: 'uuid',
      notNull: false,
      references: '"bank_accounts"(id)',
      onDelete: 'SET NULL',
    },
  });

  pgm.createIndex('invoices', ['bank_account_id']);
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropColumn('invoices', 'bank_account_id');
}