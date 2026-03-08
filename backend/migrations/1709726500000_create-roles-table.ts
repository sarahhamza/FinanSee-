/* eslint-disable @typescript-eslint/naming-convention */

exports.shorthands = undefined;

exports.up = (pgm) => {
  // Create roles table
  pgm.createTable('roles', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    name: {
      type: 'varchar(50)',
      notNull: true,
      unique: true,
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
  });

  // Insert default roles
  pgm.sql(`
    INSERT INTO roles (name, description, permissions) VALUES
    ('Business Owner', 'Propriétaire de l''entreprise avec tous les droits', '{"all": true}'::jsonb),
    ('Admin', 'Administrateur avec droits étendus', '{"manage_users": true, "manage_settings": true, "view_reports": true}'::jsonb),
    ('Accountant', 'Comptable avec accès aux finances', '{"manage_invoices": true, "view_reports": true}'::jsonb),
    ('Team Member', 'Membre de l''équipe avec accès limité', '{"view_dashboard": true}'::jsonb);
  `);
};

exports.down = (pgm: { dropTable: (arg0: string) => void; }) => {
  pgm.dropTable('roles');
};
