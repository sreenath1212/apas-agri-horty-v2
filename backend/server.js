require('dotenv').config({ path: __dirname + '/.env' }); // Load environment variables from .env file
const express = require('express');
const cors = require('cors');
const knex = require('knex'); // Import knex

const knexConfig = require('./knexfile'); // Load knex configuration
const db = knex(knexConfig.development); // Initialize knex with development config

const app = express();
const PORT = process.env.PORT || 5000; // Use port 5000 or from .env

// Middleware
app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // Enable parsing of JSON request bodies

// Basic API Route
app.get('/', (req, res) => {
  res.send('Apas Agri-Horty Backend API is running!');
});

// Products API Route
app.get('/api/products', async (req, res) => {
  try {
    const products = await db('products').select('*'); // Fetch all products from 'products' table
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// Start the server
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});