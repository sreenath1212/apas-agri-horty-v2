require('dotenv').config({ path: __dirname + '/.env' });
const express = require('express');
const cors = require('cors');
const knex = require('knex');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const knexConfig = require('./knexfile');
const db = knex(knexConfig.development);

const { protect } = require('./middleware/auth'); // Import the protect middleware

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

// Middleware
app.use(cors());
app.use(express.json());

// Basic API Route
app.get('/', (req, res) => {
  res.send('Apas Agri-Horty Backend API is running!');
});

// Products API Route (can be public)
app.get('/api/products', async (req, res) => {
  try {
    const products = await db('products').select('*');
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// --- AUTHENTICATION ROUTES ---
// User Registration
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please provide name, email, and password.' });
  }
  try {
    const existingUser = await db('users').where({ email }).first();
    if (existingUser) {
      return res.status(409).json({ message: 'User with this email already exists.' });
    }
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    const userId = uuidv4();
    await db('users').insert({
      id: userId,
      name,
      email,
      password_hash,
      registration_date: new Date()
    });
    res.status(201).json({ message: 'User registered successfully!' });
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// User Login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password.' });
  }
  try {
    const user = await db('users').where({ email }).first();
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '1h' }
    );
    res.json({ message: 'Login successful!', token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    console.error('Error logging in user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// --- PROTECTED ROUTES ---

// Get User Profile (Example of a protected route)
app.get('/api/users/profile', protect, async (req, res) => {
  // The user object is attached to req by the 'protect' middleware
  // We explicitly select the fields to send back for security
  const userProfile = {
    id: req.user.id,
    name: req.user.name,
    email: req.user.email,
    address: req.user.address,
    phone_number: req.user.phone_number,
    registration_date: req.user.registration_date
  };
  res.json(userProfile);
});

// Update User Profile (Example of a protected route)
app.put('/api/users/profile', protect, async (req, res) => {
  const { name, address, phone_number } = req.body;
  const userId = req.user.id; // Get user ID from the authenticated request

  try {
    await db('users')
      .where({ id: userId })
      .update({
        name,
        address,
        phone_number
      });
    const updatedUser = await db('users').where({ id: userId }).select('id', 'name', 'email', 'address', 'phone_number', 'registration_date').first();
    res.json({ message: 'Profile updated successfully!', user: updatedUser });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// Start the server
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});