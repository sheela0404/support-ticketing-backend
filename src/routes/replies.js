const express = require("express");
const router = express.Router();

const replyController = require("../controllers/replyController");
const { authenticate } = require("../middleware/auth");

// 💬 Reply Routes
router.get("/:ticketId/replies", authenticate, replyController.listReplies);
router.post("/:ticketId/replies", authenticate, replyController.createReply);

module.exports = router;
