
import { Router } from "express";

import { authenticate } from "../../auth/middleware/auth.middleware";

import { aiCoachRateLimiter } from "../../../middlewares/rateLimit.middleware";

import {
  sendAIMessageController,
  getAIConversationsController,
  getAIConversationByIdController,
  deleteAIConversationController,
  clearAIConversationController,
  updateAIConversationTitleController,
} from "../controllers/aiCoach.controller";

const router = Router();

// All AI Coach routes require authentication
router.use(authenticate);

// Send AI message with rate limiting
router.post("/chat", aiCoachRateLimiter, sendAIMessageController);

// Fetch conversations
router.get("/conversations", getAIConversationsController);

// Fetch single conversation
router.get(
  "/conversations/:conversationId",
  getAIConversationByIdController
);

// Delete conversation
router.delete(
  "/conversations/:conversationId",
  deleteAIConversationController
);

// Clear conversation messages
router.delete(
  "/conversations/:conversationId/messages",
  clearAIConversationController
);

// Update conversation title
router.patch(
  "/conversations/:conversationId/title",
  updateAIConversationTitleController
);

export default router;
