const express = require('express');
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const ticketRoutes = require('./routes/tickets');
const replyRoutes = require('./routes/replies');
const db = require('./db'); // Make sure this file exists and is configured

// Load environment variables
dotenv.config();

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
  res.send('🎯 Support Ticket API is running.');
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// Routes
app.use("/api/tickets", ticketRoutes);   // 🎟️ Ticket routes
app.use("/api/replies", replyRoutes);   // 💬 Reply routes

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
}); 