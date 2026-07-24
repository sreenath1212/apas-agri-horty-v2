require('dotenv').config({ path: __dirname + '/../.env' });
const jwt = require('jsonwebtoken');
const db = require('knex')(require('../knexfile').development);
const JWT_SECRET = process.env.JWT_SECRET;

// Middleware to protect routes
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await db('users')
      .where({ id: decoded.userId })
      .select(
        'id',
        'name',
        'email',
        'phone_number',
        'registration_date',
        'house_number',
        'building_name',
        'road_name',
        'area',
        'landmark',
        'post_office',
        'city',
        'state',
        'postal_code',
        'country'
      )
      .first();

    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }

    req.user = user;
    req.userId = user.id; // Optional: for convenience
    next();

  } catch (error) {
    console.error('JWT verification error:', error.message);
    return res.status(401).json({ message: 'Not authorized, token invalid or expired' });
  }
};

module.exports = { protect };
