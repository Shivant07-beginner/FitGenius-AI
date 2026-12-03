
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("exercises", {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
      },

      workout_plan_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "workout_plans",
          key: "id",
        },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },

      name: {
        type: Sequelize.STRING(120),
        allowNull: false,
      },

      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      muscle_group: {
        type: Sequelize.ENUM(
          "chest",
          "back",
          "shoulders",
          "biceps",
          "triceps",
          "legs",
          "core",
          "full_body"
        ),
        allowNull: false,
        defaultValue: "full_body",
      },

      sets: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 3,
      },

      reps: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 12,
      },

      rest_seconds: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 60,
      },

      day_number: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },

      order: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    await queryInterface.addIndex(
      "exercises",
      ["workout_plan_id"]
    );

    await queryInterface.addIndex(
      "exercises",
      ["workout_plan_id", "day_number"]
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("exercises");
  },
};
