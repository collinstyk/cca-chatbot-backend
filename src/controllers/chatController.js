const asyncHandler = require("express-async-handler");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const aiService = require("../services/aiService");

const createConversation = asyncHandler(async (req, res) => {
  const { title } = req.body;
  if (!title) {
    res.status(400);
    throw new Error("Title is required");
  }
  const conversation = await Conversation.create({
    title,
    userId: req.user
      ? req.user._id
      : `user-${`${Math.round(Math.random() * 100)}`.padStart(3, "0")}`,
  });
  res.status(201).json({ conversationId: conversation._id });
});

const getConversations = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // pagination support: ?page=1&limit=20
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const skip = (page - 1) * limit;

  const conversations = await Conversation.find({ userId })
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(limit);

  res.status(200).json(conversations);
});

const getConversationMessages = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  // pagination support: ?page=1&limit=20
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const skip = (page - 1) * limit;

  const messages = await Message.find({ conversationId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
  res.json(messages);
});

const sendChatMessage = asyncHandler(async (req, res) => {
  const { conversationId, message } = req.body;

  if (!conversationId || !message) {
    res.status(400);
    throw new Error("conversationId and message are required");
  }

  // ensure conversation exists
  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  if (
    conversation.userId &&
    req.user &&
    conversation.userId.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error("Not authorized to post in this conversation");
  }

  // save user message
  await Message.create({
    conversationId,
    role: "user",
    content: message,
  });

  // fetch last 8 messages for context
  let contextMessages = await Message.find({ conversationId })
    .sort({ createdAt: -1 })
    .limit(8);

  // reverse to chronological order
  contextMessages = contextMessages.reverse();

  // call AI service
  const aiText = await aiService.generateResponse(
    contextMessages.map((m) => ({ role: m.role, content: m.content })),
  );

  // save AI response
  await Message.create({
    conversationId,
    role: "assistant",
    content: aiText,
  });

  res.status(200).json({ message: aiText });
});

const deleteConversation = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  if (
    conversation.userId &&
    req.user &&
    conversation.userId.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error("Not authorized to delete this conversation");
  }

  await Message.deleteMany({ conversationId });
  await conversation.remove();

  res.status(200).json({ message: "Conversation deleted" });
});

const updateConversationTitle = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  const { title } = req.body;

  if (!title) {
    res.status(400);
    throw new Error("Title is required");
  }

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    res.status(404);
    throw new Error("Conversation not found");
  }

  if (
    conversation.userId &&
    req.user &&
    conversation.userId.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error("Not authorized to edit this conversation");
  }

  conversation.title = title;
  await conversation.save();

  res.status(200).json(conversation);
});

module.exports = {
  createConversation,
  getConversations,
  getConversationMessages,
  sendChatMessage,
  deleteConversation,
  updateConversationTitle,
};
