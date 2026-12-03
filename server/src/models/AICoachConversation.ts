
import {
  Model,
  DataTypes,
  Optional,
} from "sequelize";

import { sequelize } from "../config/database";

export interface AICoachMessage {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

interface AICoachConversationAttributes {
  id: string;
  userId: string;
  title: string;
  messages: AICoachMessage[];
  createdAt: Date;
  updatedAt: Date;
}

interface AICoachConversationCreationAttributes
  extends Optional<
    AICoachConversationAttributes,
    "id" | "title" | "createdAt" | "updatedAt"
  > {}

export class AICoachConversation
  extends Model<
    AICoachConversationAttributes,
    AICoachConversationCreationAttributes
  >
  implements AICoachConversationAttributes
{
  declare id: string;
  declare userId: string;
  declare title: string;
  declare messages: AICoachMessage[];
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

AICoachConversation.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "user_id",
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
      defaultValue: "New Conversation",
    },
    messages: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: "created_at",
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: "updated_at",
    },
  },
  {
    sequelize,
    tableName: "ai_coach_conversations",
    modelName: "AICoachConversation",
    timestamps: true,
    underscored: true,
  }
);
