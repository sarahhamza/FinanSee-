/* eslint-disable @typescript-eslint/naming-convention */

exports.shorthands = undefined;

exports.up = (pgm) => {
  // Add password reset fields to users table
  pgm.addColumns('users', {
    password_reset_token: {
      type: 'varchar(255)',
      notNull: false,
    },
    password_reset_expires: {
      type: 'timestamp',
      notNull: false,
    },
  });

  // Create index on password_reset_token for faster lookups
  pgm.createIndex('users', 'password_reset_token');
};

exports.down = (pgm) => {
  pgm.dropIndex('users', 'password_reset_token');
  pgm.dropColumns('users', ['password_reset_token', 'password_reset_expires']);
};
