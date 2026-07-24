/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */



// backend/db/migrations/YYYYMMDDHHMMSS_create_otp_codes_table.js

// backend/db/migrations/YYYYMMDDHHMMSS_create_otp_codes_table.js

exports.up = function(knex) {
  return knex.schema.createTable('otp_codes', function(table) {
    table.increments('id').primary(); // <--- Make sure it's 'increments'
    table.string('email').notNullable();
    table.string('otp_code').notNullable();
    table.timestamp('expires_at').notNullable();
    table.boolean('is_used').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    // Ensure temp_reg_id is NOT here if you have a separate migration for it.
    // It's added by 'add_temp_reg_id_to_otp_codes.js'
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */


exports.down = function(knex) {
  return knex.schema.dropTable('otp_codes');
};


