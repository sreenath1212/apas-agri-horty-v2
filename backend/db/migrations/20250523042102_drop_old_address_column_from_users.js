/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */


// backend/db/migrations/YYYYMMDDHHMMSS_drop_old_address_column_from_users.js

exports.up = function(knex) {
  return knex.schema.alterTable('users', function(table) {
    // Drop the old 'address' text column
    table.dropColumn('address');
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.down = function(knex) {
  return knex.schema.alterTable('users', function(table) {
    // If rolling back, re-add the 'address' text column
    table.text('address');
  });
};
