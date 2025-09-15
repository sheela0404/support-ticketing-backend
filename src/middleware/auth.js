const jwt = require("jsonwebtoken");

// 🔑 Middleware to check JWT token
exports.authenticate = (req, res, next) => {
  const token = req.header("Authorization");

  if (!token) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }

  try {
    // Remove "Bearer " if included
    const jwtToken = token.replace("Bearer ", "");
    const decoded = jwt.verify(jwtToken, process.env.JWT_SECRET || "your_jwt_secret");

    req.user = decoded; // attach user data to request
    next();
  } catch (err) {
    return res.status(400).json({ error: "Invalid token." });
  }
};
