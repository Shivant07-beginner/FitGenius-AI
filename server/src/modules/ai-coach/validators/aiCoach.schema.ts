
import { z } from "zod";

export const sendAIMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(5000, "Message cannot exceed 5000 characters"),

  conversationId: z
    .string()
    .uuid("Invalid conversation ID")
    .optional(),
});

export type SendAIMessageInput = z.infer<
  typeof sendAIMessageSchema
>;
