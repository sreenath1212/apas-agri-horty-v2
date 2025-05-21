require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Apas Agri-Horty Backend API is running!');
});

app.get('/api/products', (req, res) => {
  res.json([
    { id: '1', name: 'Organic Fertiliser', price: 150, category: 'Fertilizers', stock: 100 },
    { id: '2', name: 'Hybrid Tomato Seeds', price: 50, category: 'Seeds', stock: 200 },
    { id: '3', name: 'Gardening Hoe', price: 300, category: 'Tools', stock: 50 }
  ]);
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
