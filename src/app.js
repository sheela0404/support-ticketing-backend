// app.js
const express = require('express');
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const bcryptjs = require("bcryptjs");
const helmet = require("helmet");
const jsonwebtoken = require("jsonwebtoken");
const morgan = require("morgan");
const mysql2 = require ("mysql2");
const uuid = require ("uuid");
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const db = require('./db');
// Load environment variables
dotenv.config();

// Create Express app
const app = express();

// Middleware to parse JSON requests
app.use(express.json());

// Health check endpoint (optional)
app.get('/', (req, res) => {
  res.send('🎯 Support Ticket API is running.');
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// Start the server on PORT 5000
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
