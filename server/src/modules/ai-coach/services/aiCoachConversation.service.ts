
import { Op } from "sequelize";

import { AICoachConversation } from "../../../models";
import { AICoachMessage } from "../../../models/AICoachConversation";
import { AppError } from "../../../utils/AppError";

// GET: Fetch conversations with pagination and search
export const getUserConversations = async (
  userId: string,
  page = 1,
  limit = 10,
  search = ""
) => {
  if (!userId) {
    throw new AppError("User authentication required", 401);
  }

  if (
    !Number.isInteger(page) ||
    !Number.isInteger(limit) ||
    page < 1 ||
    limit < 1 ||
    limit > 50
  ) {
    throw new AppError("Invalid pagination parameters", 400);
  }

  const offset = (page - 1) * limit;

  const where: any = { userId };

  if (search.trim()) {
    where.title = {
      [Op.like]: `%${search.trim()}%`,
    };
  }

  const { count, rows } =
    await AICoachConversation.findAndCountAll({
      where,
      attributes: [
        "id",
        "title",
        "messages",
        "createdAt",
        "updatedAt",
      ],
      order: [["updatedAt", "DESC"]],
      limit,
      offset,
    });

  const conversations = rows.map((conversation) => {
    const messages: AICoachMessage[] =
      conversation.messages ?? [];

    return {
      id: conversation.id,
      title: conversation.title,
      messageCount: messages.length,
      lastMessage: messages.length
        ? messages[messages.length - 1].content
        : null,
      createdAt: conversation.createdAt,
      updatedAt: conversation.updatedAt,
    };
  });

  return {
    conversations,
    pagination: {
      totalRecords: count,
      currentPage: page,
      totalPages: Math.ceil(count / limit),
      limit,
      hasNextPage: page * limit < count,
      hasPreviousPage: page > 1,
    },
  };
};

// GET: Fetch one conversation
export const getConversationById = async (
  userId: string,
  conversationId: string
) => {
  if (!userId) {
    throw new AppError("User authentication required", 401);
  }

  const conversation = await AICoachConversation.findOne({
    where: {
      id: conversationId,
      userId,
    },
  });

  if (!conversation) {
    throw new AppError("Conversation not found", 404);
  }

  return conversation;
};

// DELETE: Delete complete conversation
export const deleteConversation = async (
  userId: string,
  conversationId: string
) => {
  const conversation = await getConversationById(
    userId,
    conversationId
  );

  await conversation.destroy();

  return {
    deleted: true,
    conversationId,
  };
};

// DELETE: Clear conversation messages
export const clearConversation = async (
  userId: string,
  conversationId: string
) => {
  const conversation = await getConversationById(
    userId,
    conversationId
  );

  conversation.messages = [];
  conversation.title = "New Conversation";

  await conversation.save();

  return conversation;
};

// PATCH: Update conversation title
export const updateConversationTitle = async (
  userId: string,
  conversationId: string,
  title: string
) => {
  if (!title || !title.trim()) {
    throw new AppError(
      "Conversation title cannot be empty",
      400
    );
  }

  if (title.trim().length > 200) {
    throw new AppError(
      "Title cannot exceed 200 characters",
      400
    );
  }

  const conversation = await getConversationById(
    userId,
    conversationId
  );

  conversation.title = title.trim();

  await conversation.save();

  return conversation;
};
