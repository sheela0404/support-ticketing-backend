const express = require('express');
const router = express.Router();
const pool = require('../utils/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const uuidv4 = require('../utils/uuid');
const { authenticateToken } = require('../middlewares/auth');
require('dotenv').config();

// Register route
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ message: 'Name, email, and password are required' });

  try {
    const [existingUser] = await pool.query('SELECT * FROM Users WHERE email = ?', [email]);
    if (existingUser.length > 0)
      return res.status(409).json({ message: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const id = uuidv4();

    await pool.query('INSERT INTO Users (id, name, email, password_hash) VALUES (?, ?, ?, ?)', [
      id,
      name,
      email,
      hashedPassword,
    ]);

    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login route
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: 'Email and password are required' });

  try {
    const [userRows] = await pool.query('SELECT * FROM Users WHERE email = ?', [email]);
    if (userRows.length === 0)
      return res.status(401).json({ message: 'Invalid email or password' });

    const user = userRows[0];
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch)
      return res.status(401).json({ message: 'Invalid email or password' });

    const payload = { id: user.id, role: user.role, email: user.email };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    });

    res.json({ token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user profile route
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const [userRows] = await pool.query('SELECT id, name, email, role, created_at FROM Users WHERE id = ?', [
      req.user.id,
    ]);
    if (userRows.length === 0)
      return res.status(404).json({ message: 'User not found' });

    res.json(userRows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
