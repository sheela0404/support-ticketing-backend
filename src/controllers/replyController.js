const db = require("../config/db");
const { v4: uuidv4 } = require("uuid");

// 📌 List all replies for a ticket
exports.listReplies = async (req, res) => {
  try {
    const { ticketId } = req.params;

    // Check if ticket exists
    const [ticket] = await db.query("SELECT * FROM Tickets WHERE id = ?", [ticketId]);
    if (ticket.length === 0) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    // Get replies
    const [replies] = await db.query(
      `SELECT Replies.id, Replies.message, Replies.created_at, Users.name AS sender_name, Users.role AS sender_role
       FROM Replies
       JOIN Users ON Replies.sender_id = Users.id
       WHERE Replies.ticket_id = ?
       ORDER BY Replies.created_at ASC`,
      [ticketId]
    );

    res.json({ ticketId, replies });
  } catch (err) {
    console.error("Error fetching replies:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// 📌 Create a new reply for a ticket
exports.createReply = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { message } = req.body;
    const senderId = req.user.id; // comes from authenticate middleware

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Check if ticket exists
    const [ticket] = await db.query("SELECT * FROM Tickets WHERE id = ?", [ticketId]);
    if (ticket.length === 0) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    // Create reply
    const replyId = uuidv4();
    await db.query(
      "INSERT INTO Replies (id, ticket_id, sender_id, message) VALUES (?, ?, ?, ?)",
      [replyId, ticketId, senderId, message]
    );

    res.json({
      message: "Reply added successfully",
      reply: { id: replyId, ticketId, senderId, message }
    });
  } catch (err) {
    console.error("Error creating reply:", err);
    res.status(500).json({ error: "Server error" });
  }
};
