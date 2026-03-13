const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  createConversation,
  getConversations,
  getConversationMessages,
  sendChatMessage,
  deleteConversation,
  updateConversationTitle,
} = require("../controllers/chatController");

// all chat-related routes require authentication
router.post("/conversations", protect, createConversation);
router.get("/conversations", protect, getConversations);
router.get(
  "/conversations/:conversationId/messages",
  protect,
  getConversationMessages,
);
router.post("/chat", protect, sendChatMessage);

// update conversation title
router.patch(
  "/conversations/:conversationId",
  protect,
  updateConversationTitle,
);

// delete a conversation + its messages
router.delete("/conversations/:conversationId", protect, deleteConversation);
module.exports = router;
