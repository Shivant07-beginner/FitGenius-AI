
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("workout_sessions", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      workout_plan_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "workout_plans", key: "id" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      },
      status: {
        type: Sequelize.ENUM("in_progress", "completed", "cancelled"),
        allowNull: false,
        defaultValue: "in_progress",
      },
      started_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      completed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      duration_seconds: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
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

    await queryInterface.addIndex("workout_sessions", ["user_id"]);
    await queryInterface.addIndex("workout_sessions", ["workout_plan_id"]);
    await queryInterface.addIndex("workout_sessions", ["user_id", "status"]);

    await queryInterface.createTable("session_exercises", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      session_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "workout_sessions", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      exercise_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "exercises", key: "id" },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      },
      name: {
        type: Sequelize.STRING(120),
        allowNull: false,
      },
      muscle_group: {
        type: Sequelize.ENUM(
          "chest", "back", "shoulders", "biceps",
          "triceps", "legs", "core", "full_body"
        ),
        allowNull: false,
        defaultValue: "full_body",
      },
      planned_sets: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      planned_reps: {
        type: Sequelize.INTEGER,
        allowNull: false,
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
      sort_order: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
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

    await queryInterface.addIndex("session_exercises", ["session_id"]);
    await queryInterface.addIndex("session_exercises", ["exercise_id"]);

    await queryInterface.createTable("set_logs", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      session_exercise_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "session_exercises", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      set_number: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      weight_kg: {
        type: Sequelize.DECIMAL(7, 2),
        allowNull: false,
        defaultValue: 0,
      },
      reps: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      is_completed: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      completed_at: {
        type: Sequelize.DATE,
        allowNull: true,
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

    await queryInterface.addIndex(
      "set_logs",
      ["session_exercise_id", "set_number"],
      { unique: true, name: "set_logs_exercise_set_unique" }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("set_logs");
    await queryInterface.dropTable("session_exercises");
    await queryInterface.dropTable("workout_sessions");

    await queryInterface.sequelize.query(
      "DROP TYPE IF EXISTS `enum_session_exercises_muscle_group`;"
    );
    await queryInterface.sequelize.query(
      "DROP TYPE IF EXISTS `enum_workout_sessions_status`;"
    );
  },
};
