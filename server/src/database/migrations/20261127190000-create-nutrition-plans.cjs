
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("nutrition_plans", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },

      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      name: {
        type: Sequelize.STRING(120),
        allowNull: false,
      },

      goal_type: {
        type: Sequelize.ENUM(
          "weight_loss",
          "muscle_gain",
          "maintain_weight"
        ),
        allowNull: false,
      },

      dietary_preference: {
        type: Sequelize.ENUM(
          "vegetarian",
          "eggetarian",
          "vegan",
          "non_vegetarian"
        ),
        allowNull: false,
      },

      age: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },

      sex: {
        type: Sequelize.ENUM("male", "female"),
        allowNull: false,
      },

      weight_kg: {
        type: Sequelize.DECIMAL(6, 2),
        allowNull: false,
      },

      height_cm: {
        type: Sequelize.DECIMAL(6, 2),
        allowNull: false,
      },

      activity_level: {
        type: Sequelize.ENUM(
          "sedentary",
          "lightly_active",
          "moderately_active",
          "very_active",
          "extra_active"
        ),
        allowNull: false,
      },

      target_calories: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },

      protein_grams: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },

      carbohydrate_grams: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },

      fat_grams: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },

      meals_per_day: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },

      meals: {
        type: Sequelize.JSON,
        allowNull: false,
      },

      estimated_totals: {
        type: Sequelize.JSON,
        allowNull: false,
      },

      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("nutrition_plans");
  },
};
