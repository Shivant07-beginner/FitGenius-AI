
import type { GoogleGenAI } from "@google/genai" with { "resolution-mode": "import" };

import {
  AICoachConversation
} from "../../../models";

import type { AICoachMessage } from "../../../models/AICoachConversation";

import { AppError } from "../../../utils/AppError";
import { getAIUserContext } from "./aiContext.service";

// Message type used by AI Coach
type ChatMessage = AICoachMessage;

// Input type
interface SendAIMessageInput {
  userId: string;
  message: string;
  conversationId?: string;
}

// Gemini client
const getGeminiClient = async (): Promise<GoogleGenAI> => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new AppError(
      "Gemini API key is not configured",
      500
    );
  }

  const { GoogleGenAI } = await import("@google/genai");

  return new GoogleGenAI({ apiKey });
};

// Generate conversation title
const generateConversationTitle = (
  message: string
): string => {
  const cleanedMessage = message
    .trim()
    .replace(/\s+/g, " ");

  return cleanedMessage.length > 50
    ? `${cleanedMessage.substring(0, 47)}...`
    : cleanedMessage;
};

// Main AI Coach service
export const sendAIMessage = async ({
  userId,
  message,
  conversationId,
}: SendAIMessageInput) => {
  try {
    // 1. Validate input
    if (!userId) {
      throw new AppError(
        "User authentication required",
        401
      );
    }

    if (!message || !message.trim()) {
      throw new AppError(
        "Message cannot be empty",
        400
      );
    }

    // 2. Initialize Gemini
    const gemini = await getGeminiClient();

    // 3. Fetch user fitness context
    const userContext = await getAIUserContext(userId);

    // 4. Find existing conversation if supplied
    let conversation: AICoachConversation | null = null;

    if (conversationId) {
      conversation = await AICoachConversation.findOne({
        where: {
          id: conversationId,
          userId,
        },
      });

      if (!conversation) {
        throw new AppError(
          "Conversation not found",
          404
        );
      }
    }

    // 5. Read existing conversation messages
    const existingMessages: ChatMessage[] =
      (conversation?.messages ?? []) as ChatMessage[];

    // 6. Keep latest 20 messages for AI context
    const recentMessages = existingMessages.slice(-20);

    // 7. Build conversation history
    const history = recentMessages.map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.content }],
    }));

    // 8. Generate AI response
    const chat = gemini.chats.create({
      model: process.env.GEMINI_CHAT_MODEL || "gemini-2.5-flash",
      history,
      config: {
        systemInstruction: `
You are FitGenius AI Coach, a helpful fitness and nutrition assistant.

Use the user's fitness information when relevant.

User fitness context:
${JSON.stringify(userContext)}

Provide practical, safe, personalized fitness and nutrition guidance.
Do not diagnose medical conditions.
        `.trim(),
      },
    });

    const response = await chat.sendMessage({
      message: message.trim(),
    });

    const assistantMessage =
      response.text?.trim() ||
      "I'm sorry, I couldn't generate a response. Please try again.";

    // 9. Save conversation messages
   const updatedMessages: ChatMessage[] = [
  ...existingMessages,
  {
    role: "user",
    content: message.trim(),
    createdAt: new Date().toISOString(),
  },
  {
    role: "assistant",
    content: assistantMessage,
    createdAt: new Date().toISOString(),
  },
];

    // 10. Create or update conversation
    if (conversation) {
      await conversation.update({
        messages: updatedMessages,
      });
    } else {
      conversation = await AICoachConversation.create({
        userId,
        title: generateConversationTitle(message),
        messages: updatedMessages,
      });
    }

    return {
      conversationId: conversation.id,
      title: conversation.title,
      message: assistantMessage,
      messages: updatedMessages,
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    console.error("AI Coach error:", error);

    throw new AppError(
      "Failed to generate AI Coach response",
      500
    );
  }
};
