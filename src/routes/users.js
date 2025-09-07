const express = require('express');
const router = express.Router();
const { authenticateToken, authorizeRoles } = require('../middlewares/auth');
const usersController = require('../controllers/usersController');

// Get current logged-in user profile
router.get('/me', authenticateToken, usersController.getCurrentUserProfile);

// (Optional) Admin-only: Get list of all users
router.get('/', authenticateToken, authorizeRoles('Admin'), usersController.listUsers);

module.exports = router;
