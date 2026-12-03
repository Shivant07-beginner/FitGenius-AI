
import { Sequelize } from "sequelize";
import { env } from "./env";

export const sequelize = new Sequelize({
  dialect: "mysql",

  host: env.DB_HOST,
  port: env.DB_PORT,

  database: env.DB_NAME,
  username: env.DB_USER,
  password: env.DB_PASSWORD,

  logging:
    env.NODE_ENV === "development"
      ? console.log
      : false,

  timezone: "+00:00",

  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  },

  dialectOptions: {
    charset: "utf8mb4",
    ...(env.NODE_ENV === "production"
      ? {
          ssl: {
            rejectUnauthorized: true
          }
        }
      : {})
  },

  define: {
    underscored: true,
    timestamps: true
  }
});

export const connectDatabase = async (): Promise<void> => {
  await sequelize.authenticate();

  console.log("MySQL/TiDB connection established successfully.");
};
