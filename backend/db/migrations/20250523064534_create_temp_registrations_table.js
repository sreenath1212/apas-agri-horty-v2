/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */


// backend/db/migrations/YYYYMMDDHHMMSS_create_temp_registrations_table.js

exports.up = function(knex) {
  return knex.schema.createTable('temp_registrations', function(table) {
    table.string('id').primary(); // A unique ID for this temporary registration session
    table.string('name').notNullable();
    table.string('email').notNullable().unique();
    table.string('phone_number').notNullable().unique();
    table.boolean('is_verified').defaultTo(false); // To track if OTP is verified
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('expires_at'); // To clean up old unverified entries
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.down = function(knex) {
  return knex.schema.dropTable('temp_registrations');
};
