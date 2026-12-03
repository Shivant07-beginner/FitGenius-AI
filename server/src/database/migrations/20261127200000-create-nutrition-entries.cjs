
"use strict";

const Sequelize = require("sequelize");
const { DataTypes } = Sequelize;

module.exports = {
  async up(queryInterface) {
    await queryInterface.createTable("nutrition_entries", {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },

      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      entry_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      meal_type: {
        type: DataTypes.ENUM(
          "breakfast",
          "lunch",
          "snack",
          "dinner"
        ),
        allowNull: false,
      },

      food_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      quantity: {
        type: DataTypes.DECIMAL(8, 2),
        allowNull: false,
      },

      unit: {
        type: DataTypes.STRING(30),
        allowNull: false,
      },

      calories: {
        type: DataTypes.DECIMAL(8, 2),
        allowNull: false,
      },

      protein_grams: {
        type: DataTypes.DECIMAL(8, 2),
        allowNull: false,
      },

      carbohydrate_grams: {
        type: DataTypes.DECIMAL(8, 2),
        allowNull: false,
      },

      fat_grams: {
        type: DataTypes.DECIMAL(8, 2),
        allowNull: false,
      },

      notes: {
        type: DataTypes.STRING(500),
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
  },

  async down(queryInterface) {
    await queryInterface.dropTable("nutrition_entries");
  },
};
