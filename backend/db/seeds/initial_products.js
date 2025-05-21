/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function(knex) {
  // Deletes ALL existing entries
  await knex('products').del()
  await knex('products').insert([
    {
      id: 'prod_1',
      name: 'Organic Compost (5kg)',
      description: 'High-quality organic compost for enriched soil.',
      category: 'Fertilizers',
      price: 250.00,
      stock_quantity: 150,
      image_urls: ['/images/compost1.jpg', '/images/compost2.jpg']
    },
    {
      id: 'prod_2',
      name: 'Paddy Seeds (Local Variety)',
      description: 'Traditional paddy seeds, high yield.',
      category: 'Seeds',
      price: 120.50,
      stock_quantity: 500,
      image_urls: ['/images/paddy_seeds1.jpg']
    },
    {
      id: 'prod_3',
      name: 'Garden Trowel Set',
      description: 'Durable 3-piece garden trowel set.',
      category: 'Tools',
      price: 450.00,
      stock_quantity: 80,
      image_urls: ['/images/trowel_set1.jpg', '/images/trowel_set2.jpg']
    }
  ]);
};

