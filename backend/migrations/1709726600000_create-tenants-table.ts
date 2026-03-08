/* eslint-disable @typescript-eslint/naming-convention */

exports.shorthands = undefined;

exports.up = (pgm) => {
  // Create tenants table
  pgm.createTable('tenants', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    name: {
      type: 'varchar(255)',
      notNull: true,
    },
    slug: {
      type: 'varchar(100)',
      notNull: true,
      unique: true,
    },
    siret: {
      type: 'varchar(14)',
      notNull: false,
    },
    address: {
      type: 'text',
      notNull: false,
    },
    phone: {
      type: 'varchar(20)',
      notNull: false,
    },
    email: {
      type: 'varchar(255)',
      notNull: false,
    },
    logo_url: {
      type: 'text',
      notNull: false,
    },
    default_vat_rate: {
      type: 'decimal(5,2)',
      notNull: true,
      default: 20.00,
    },
    currency: {
      type: 'varchar(3)',
      notNull: true,
      default: 'EUR',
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

  // Create index on slug
  pgm.createIndex('tenants', 'slug');
  
  // Create index on siret for faster search
  pgm.createIndex('tenants', 'siret', { where: 'siret IS NOT NULL' });
};

exports.down = (pgm: { dropTable: (arg0: string) => void; }) => {
  pgm.dropTable('tenants');
};
