const db = require("../config/db");
const { v4: uuidv4 } = require("uuid");

// Allowed values
const ALLOWED_ISSUE_TYPES = ["Billing", "Bug", "Feature Request", "Other"];
const ALLOWED_STATUSES = ["Open", "In Progress", "Closed"];

// 📌 List Tickets (Admin: all, Customer: own)
exports.listTickets = async (req, res) => {
  try {
    let tickets;
    if (req.user.role === "Admin") {
      [tickets] = await db.query(
        `SELECT Tickets.*, Users.name AS customer_name, Users.email AS customer_email
         FROM Tickets
         JOIN Users ON Tickets.user_id = Users.id
         ORDER BY Tickets.created_at DESC`
      );
    } else {
      [tickets] = await db.query(
        "SELECT * FROM Tickets WHERE user_id = ? ORDER BY created_at DESC",
        [req.user.id]
      );
    }

    res.json({ tickets });
  } catch (err) {
    console.error("Error fetching tickets:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// 📌 View Single Ticket (with replies)
exports.viewTicket = async (req, res) => {
  try {
    const { id } = req.params;

    // Find ticket
    const [tickets] = await db.query(
      `SELECT Tickets.*, Users.name AS customer_name, Users.email AS customer_email
       FROM Tickets
       JOIN Users ON Tickets.user_id = Users.id
       WHERE Tickets.id = ?`,
      [id]
    );

    if (tickets.length === 0) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    const ticket = tickets[0];

    // Permission check
    if (req.user.role !== "Admin" && ticket.user_id !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Fetch replies
    const [replies] = await db.query(
      `SELECT Replies.id, Replies.message, Replies.created_at, Users.name AS sender_name, Users.role AS sender_role
       FROM Replies
       JOIN Users ON Replies.sender_id = Users.id
       WHERE Replies.ticket_id = ?
       ORDER BY Replies.created_at ASC`,
      [id]
    );

    res.json({ ticket, replies });
  } catch (err) {
    console.error("Error viewing ticket:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// 📌 Create New Ticket
exports.createNewTicket = async (req, res) => {
  try {
    const { subject, issue_type, description } = req.body;
    const userId = req.user.id;

    if (!subject || !issue_type || !description) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (!ALLOWED_ISSUE_TYPES.includes(issue_type)) {
      return res.status(400).json({ error: `Invalid issue type. Allowed: ${ALLOWED_ISSUE_TYPES.join(", ")}` });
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

// 📌 Update Ticket (Admin only)
exports.updateExistingTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { issue_type, status } = req.body;

    if (issue_type && !ALLOWED_ISSUE_TYPES.includes(issue_type)) {
      return res.status(400).json({ error: `Invalid issue type. Allowed: ${ALLOWED_ISSUE_TYPES.join(", ")}` });
    }

    if (status && !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Allowed: ${ALLOWED_STATUSES.join(", ")}` });
    }

    await db.query(
      "UPDATE Tickets SET issue_type = COALESCE(?, issue_type), status = COALESCE(?, status), updated_at = NOW() WHERE id = ?",
      [issue_type, status, id]
    );

    res.json({ message: "Ticket updated successfully" });
  } catch (err) {
    console.error("Error updating ticket:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// 📌 Delete Ticket (Admin or Owner)
exports.deleteExistingTicket = async (req, res) => {
  try {
    const { id } = req.params;

    // Check ticket
    const [tickets] = await db.query("SELECT * FROM Tickets WHERE id = ?", [id]);
    if (tickets.length === 0) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    const ticket = tickets[0];

    // Permission check
    if (req.user.role !== "Admin" && ticket.user_id !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    await db.query("DELETE FROM Tickets WHERE id = ?", [id]);

    res.json({ message: "Ticket deleted successfully" });
  } catch (err) {
    console.error("Error deleting ticket:", err);
    res.status(500).json({ error: "Server error" });
  }
};
