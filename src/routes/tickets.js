const express = require("express");
const router = express.Router();

const db = require("../db");
// filepath: e:\PROJECTS\support-ticketing\backend\src\routes\tickets.js
const { v4: uuidv4 } = require("uuid");


// Allowed values
const ALLOWED_ISSUE_TYPES = ["Billing", "Bug", "Feature Request", "Other"];
const ALLOWED_STATUSES = ["Open", "In Progress", "Closed"];

// 📌 Create New Ticket
exports.createNewTicket = async (req, res) => {
  try {
    const { subject, issue_type, description } = req.body;
    const userId = req.user.id;

    if (!subject || !issue_type || !description) {
      return res.status(400).json({ error: "All fields are required." });
    }

    if (!ALLOWED_ISSUE_TYPES.includes(issue_type)) {
      return res
        .status(400)
        .json({ error: `Issue type must be one of: ${ALLOWED_ISSUE_TYPES.join(", ")}` });
    }

    const ticketId = uuidv4();
    await db.query(
      "INSERT INTO Tickets (id, user_id, subject, issue_type, description, status) VALUES (?, ?, ?, ?, ?, 'Open')",
      [ticketId, userId, subject, issue_type, description]
    );

    res.json({ message: "Ticket created successfully", ticketId });
  } catch (err) {
    console.error("Error creating ticket:", err);
    res.status(500).json({ error: "Server error" });
  }
};
module.exports = router;