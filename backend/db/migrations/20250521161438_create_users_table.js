/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('users', function(table) {
    table.string('id').primary(); // Unique user ID
    table.string('name').notNullable();
    table.string('email').notNullable().unique(); // Email must be unique
    table.string('password_hash').notNullable(); // Storing hashed password
    table.text('address');
    table.string('phone_number');
    table.timestamp('registration_date').defaultTo(knex.fn.now());
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.down = function(knex) {
  return knex.schema.dropTable('users');
};


