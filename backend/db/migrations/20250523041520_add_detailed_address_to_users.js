/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */


// backend/db/migrations/YYYYMMDDHHMMSS_add_detailed_address_to_users.js

exports.up = function(knex) {
  return knex.schema.alterTable('users', function(table) {
    // Adding new, detailed address fields
    // Making them nullable initially for existing users
    table.string('house_number');
    table.string('building_name');
    table.string('road_name');
    table.string('area');
    table.string('landmark'); // For 'nearby_landmarks'
    table.string('post_office');
    table.string('city');
    table.string('state');
    table.string('postal_code'); // For 'pincode'
    table.string('country');
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.down = function(knex) {
  return knex.schema.alterTable('users', function(table) {
    // Dropping the newly added address fields if rolling back
    table.dropColumn('house_number');
    table.dropColumn('building_name');
    table.dropColumn('road_name');
    table.dropColumn('area');
    table.dropColumn('landmark');
    table.dropColumn('post_office');
    table.dropColumn('city');
    table.dropColumn('state');
    table.dropColumn('postal_code');
    table.dropColumn('country');
  });
};