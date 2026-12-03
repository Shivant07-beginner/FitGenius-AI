
import { Request, Response, NextFunction } from "express";

import { sendAIMessage } from "../services/aiCoach.service";

import {
  getUserConversations,
  getConversationById,
  deleteConversation,
  clearConversation,
  updateConversationTitle,
} from "../services/aiCoachConversation.service";

import { sendAIMessageSchema } from "../validators/aiCoach.schema";
import { AppError } from "../../../utils/AppError";

// POST: Send AI Coach Message
export const sendAIMessageController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.userId;

    if (!userId) {
      throw new AppError("User authentication required", 401);
    }

    const validation = sendAIMessageSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        validation.error.issues[0]?.message ||
          "Invalid request data",
        400
      );
    }

    const result = await sendAIMessage({
      userId,
      message: validation.data.message,
      conversationId: validation.data.conversationId,
    });

    res.status(200).json({
      success: true,
      message: "AI Coach response generated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// GET: Fetch all conversations
export const getAIConversationsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.userId;

    if (!userId) {
      throw new AppError("User authentication required", 401);
    }

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    const search = String(req.query.search ?? "");

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 50
    ) {
      throw new AppError(
        "Invalid pagination parameters",
        400
      );
    }

    const result = await getUserConversations(
      userId,
      page,
      limit,
      search
    );

    res.status(200).json({
      success: true,
      message: "AI Coach conversations fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// GET: Fetch single conversation
export const getAIConversationByIdController = async (
  req: Request<{ conversationId: string }>,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.userId;

    if (!userId) {
      throw new AppError("User authentication required", 401);
    }

    const conversation = await getConversationById(
      userId,
      req.params.conversationId
    );

    res.status(200).json({
      success: true,
      message: "AI Coach conversation fetched successfully",
      data: conversation,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE: Delete conversation
export const deleteAIConversationController = async (
  req: Request<{ conversationId: string }>,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.userId;

    if (!userId) {
      throw new AppError("User authentication required", 401);
    }

    const result = await deleteConversation(
      userId,
      req.params.conversationId
    );

    res.status(200).json({
      success: true,
      message: "AI Coach conversation deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE: Clear conversation messages
export const clearAIConversationController = async (
  req: Request<{ conversationId: string }>,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.userId;

    if (!userId) {
      throw new AppError("User authentication required", 401);
    }

    const conversation = await clearConversation(
      userId,
      req.params.conversationId
    );

    res.status(200).json({
      success: true,
      message: "AI Coach conversation cleared successfully",
      data: {
        conversationId: conversation.id,
        title: conversation.title,
        messages: conversation.messages,
      },
    });
  } catch (error) {
    next(error);
  }
};

// PATCH: Update conversation title
export const updateAIConversationTitleController = async (
  req: Request<{ conversationId: string }>,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.userId;

    if (!userId) {
      throw new AppError("User authentication required", 401);
    }

    const { title } = req.body;

    if (typeof title !== "string") {
      throw new AppError("Title must be a string", 400);
    }

    const conversation = await updateConversationTitle(
      userId,
      req.params.conversationId,
      title
    );

    res.status(200).json({
      success: true,
      message: "AI Coach conversation title updated successfully",
      data: {
        conversationId: conversation.id,
        title: conversation.title,
        updatedAt: conversation.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};
