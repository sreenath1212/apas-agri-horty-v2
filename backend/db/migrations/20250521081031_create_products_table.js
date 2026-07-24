/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */



/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */


exports.up = function(knex) {
  return knex.schema.createTable('products', function(table) {
    table.string('id').primary(); // Product ID
    table.string('name').notNullable();
    table.text('description');
    table.string('category').notNullable();
    table.decimal('price', 10, 2).notNullable(); // 10 total digits, 2 after decimal
    table.integer('stock_quantity').notNullable().defaultTo(0);
    table.specificType('image_urls', 'text[]'); // Array of text for image URLs
    table.timestamp('date_added').defaultTo(knex.fn.now());
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('products');
};