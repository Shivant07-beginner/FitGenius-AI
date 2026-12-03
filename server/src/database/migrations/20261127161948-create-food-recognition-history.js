
"use strict";

const { DataTypes, Sequelize } = require("sequelize");

module.exports = {
  async up(queryInterface) {
    await queryInterface.createTable("food_recognition_history", {
      id: {
        type: DataTypes.CHAR(36),
        allowNull: false,
        primaryKey: true,
      },
      user_id: {
  type: "CHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin",
  allowNull: false,
  references: {
    model: "users",
    key: "id",
  },
  onUpdate: "CASCADE",
  onDelete: "CASCADE",
},
      image_url: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      recognized_foods: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      total_calories: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      total_protein_grams: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      total_carbohydrate_grams: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      total_fat_grams: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      confidence: {
        type: DataTypes.DECIMAL(4, 3),
        allowNull: false,
      },
      notes: {
        type: DataTypes.STRING(1000),
        allowNull: true,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

    await queryInterface.addIndex(
      "food_recognition_history",
      ["user_id", "created_at"],
      { name: "food_recognition_history_user_created_idx" }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("food_recognition_history");
  },
};
