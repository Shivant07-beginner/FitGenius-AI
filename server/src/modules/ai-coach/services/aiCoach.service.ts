
import { GoogleGenAI } from "@google/genai";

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
const getGeminiClient = (): GoogleGenAI => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new AppError(
      "Gemini API key is not configured",
      500
    );
  }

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
    const gemini = getGeminiClient();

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

    // 7. System prompt
    const systemPrompt = `
You are FitGenius AI, an intelligent personal fitness coach.

YOUR RESPONSIBILITIES:
1. Help users achieve their fitness goals.
2. Provide practical workout recommendations.
3. Help users understand nutrition and calories.
4. Explain protein, carbohydrates and fats.
5. Analyze fitness progress using available user data.
6. Recommend sustainable fitness habits.
7. Encourage consistency and healthy lifestyle choices.

USER FITNESS DATA:
${JSON.stringify(userContext, null, 2)}

IMPORTANT RULES:
- Use the provided fitness data when relevant.
- Never invent missing user information.
- Clearly mention when information is unavailable.
- Give practical and understandable answers.
- Avoid crash diets and extreme workouts.
- Never diagnose medical conditions.
- Encourage professional medical advice for medical concerns.
- Keep answers structured and conversational.
- Be supportive, accurate and motivating.
`;

    // 8. Prepare Gemini conversation history
    const chatHistory = recentMessages.map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.content }],
    }));

    // 9. Generate AI response
    const response = await gemini.models.generateContent({
      model:
        process.env.GEMINI_CHAT_MODEL ||
        "gemini-2.5-flash",

      contents: [
        ...chatHistory,
        {
          role: "user",
          parts: [{ text: message.trim() }],
        },
      ],

      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
        maxOutputTokens: 1200,
      },
    });

    const aiReply = response.text?.trim();

    if (!aiReply) {
      throw new Error(
        "Gemini returned an empty response"
      );
    }

    // 10. Create updated conversation messages
    const updatedMessages: ChatMessage[] = [
      ...existingMessages,

      {
        role: "user",
        content: message.trim(),
        createdAt: new Date().toISOString(),
      },

      {
        role: "assistant",
        content: aiReply,
        createdAt: new Date().toISOString(),
      },
    ];

    // 11. Create or update conversation after successful AI response
    if (!conversation) {
      conversation = await AICoachConversation.create({
        userId,
        title: generateConversationTitle(message),
        messages: updatedMessages,
      });
    } else {
      conversation.messages = updatedMessages;
      await conversation.save();
    }

    // 12. Return result
    return {
      conversationId: conversation.id,
      title: conversation.title,
      reply: aiReply,
      messages: updatedMessages,
    };

  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    console.error("AI Coach service error:", {
      message:
        error instanceof Error
          ? error.message
          : String(error),

      stack:
        error instanceof Error
          ? error.stack
          : undefined,

      error,
    });

    throw new AppError(
      "Failed to generate AI Coach response",
      502
    );
  }
};
