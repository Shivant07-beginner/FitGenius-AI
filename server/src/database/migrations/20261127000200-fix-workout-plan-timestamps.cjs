
"use strict";

module.exports = {
  async up(queryInterface) {
    await queryInterface.renameColumn(
      "workout_plans",
      "createdAt",
      "created_at"
    );

    await queryInterface.renameColumn(
      "workout_plans",
      "updatedAt",
      "updated_at"
    );
  },

  async down(queryInterface) {
    await queryInterface.renameColumn(
      "workout_plans",
      "created_at",
      "createdAt"
    );

    await queryInterface.renameColumn(
      "workout_plans",
      "updated_at",
      "updatedAt"
    );
  },
};
