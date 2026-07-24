/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */



// backend/db/migrations/YYYYMMDDHHMMSS_add_temp_reg_id_to_otp_codes.js

exports.up = function(knex) {
  return knex.schema.alterTable('otp_codes', function(table) {
    // Add a foreign key to link OTPs to a temporary registration session
    table.string('temp_reg_id')
         .references('id')
         .inTable('temp_registrations')
         .onDelete('CASCADE') // If temp_registration is deleted, delete associated OTPs
         .nullable(); // Make it nullable for existing OTPs not linked to temp_reg
    // We are explicitly NOT adding a 'type' column, as requested.
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.down = function(knex) {
  return knex.schema.alterTable('otp_codes', function(table) {
    table.dropColumn('temp_reg_id');
  });
};