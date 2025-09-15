const mysql = require("mysql2/promise");

// ⚡ Create MySQL connection pool
const db = mysql.createPool({
  host: "localhost",     // change if needed
  user: "support_user",  // your MySQL user
  password: "yourpassword", // your MySQL password
  database: "support_db", // your DB name
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

module.exports = db;
