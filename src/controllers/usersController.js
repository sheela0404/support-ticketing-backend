// usersController.js
// Basic user controller template


// Get current logged-in user profile
const getCurrentUserProfile = async (req, res) => {
  try {
    res.json({ message: 'User profile endpoint', user: req.user });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// (Optional) Admin-only: Get list of all users
const listUsers = async (req, res) => {
  try {
    // Replace with actual DB logic to fetch all users
    console.log('Testing');
    res.json({ message: 'List of users (not implemented)' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getCurrentUserProfile,
  listUsers,
};
