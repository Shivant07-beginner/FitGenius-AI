
"use strict";

const { DataTypes } = require("sequelize");

module.exports = {
  async up(queryInterface) {
    // 1. Users
    await queryInterface.createTable("users", {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false
      },

      name: {
        type: DataTypes.STRING(100),
        allowNull: false
      },

      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true
      },

      password: {
        type: DataTypes.STRING(255),
        allowNull: false
      },

      date_of_birth: {
        type: DataTypes.DATEONLY,
        allowNull: true
      },

      gender: {
        type: DataTypes.STRING(20),
        allowNull: true
      },

      height_cm: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true
      },

      activity_level: {
        type: DataTypes.STRING(30),
        allowNull: true
      },

      created_at: {
        type: DataTypes.DATE,
        allowNull: false
      },

      updated_at: {
        type: DataTypes.DATE,
        allowNull: false
      }
    });

    // 2. Refresh tokens
    await queryInterface.createTable("refresh_tokens", {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false
      },

      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },

      token_hash: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true
      },

      expires_at: {
        type: DataTypes.DATE,
        allowNull: false
      },

      revoked_at: {
        type: DataTypes.DATE,
        allowNull: true
      },

      created_at: {
        type: DataTypes.DATE,
        allowNull: false
      },

      updated_at: {
        type: DataTypes.DATE,
        allowNull: false
      }
    });

    await queryInterface.addIndex(
      "refresh_tokens",
      ["user_id"]
    );

    await queryInterface.addIndex(
      "refresh_tokens",
      ["expires_at"]
    );

    // 3. Fitness goals
    await queryInterface.createTable("fitness_goals", {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false
      },

      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },

      goal_type: {
        type: DataTypes.STRING(50),
        allowNull: false
      },

      target_weight_kg: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true
      },

      target_date: {
        type: DataTypes.DATEONLY,
        allowNull: true
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },

      created_at: {
        type: DataTypes.DATE,
        allowNull: false
      },

      updated_at: {
        type: DataTypes.DATE,
        allowNull: false
      }
    });

    await queryInterface.addIndex(
      "fitness_goals",
      ["user_id", "is_active"]
    );

    // 4. Body measurements
    await queryInterface.createTable("body_measurements", {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false
      },

      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id"
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },

      weight_kg: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false
      },

      waist_cm: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true
      },

      chest_cm: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true
      },

      hip_cm: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true
      },

      body_fat_percentage: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true
      },

      recorded_at: {
        type: DataTypes.DATE,
        allowNull: false
      },

      created_at: {
        type: DataTypes.DATE,
        allowNull: false
      },

      updated_at: {
        type: DataTypes.DATE,
        allowNull: false
      }
    });

    await queryInterface.addIndex(
      "body_measurements",
      ["user_id", "recorded_at"]
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("body_measurements");
    await queryInterface.dropTable("fitness_goals");
    await queryInterface.dropTable("refresh_tokens");
    await queryInterface.dropTable("users");
  }
};
