
import app from "./app";
import { env } from "./config/env";
import { connectDatabase, sequelize } from "./config/database";
import "./models";
import authRoutes from "./modules/auth/routes/auth.routes";

let httpServer: ReturnType<typeof app.listen> | undefined;


const startServer = async (): Promise<void> => {
  try {
    // 1. Establish database connection
    await connectDatabase();

    // 2. Start HTTP server
    httpServer = app.listen(env.PORT, () => {
      console.log(
        `FitGenius AI API running on port ${env.PORT}`
      );

      console.log(
        `Health: http://localhost:${env.PORT}/api/v1/health`
      );
    });
  } catch (error) {
    console.error("Failed to start application:", error);

    await sequelize.close().catch(() => undefined);

    process.exitCode = 1;
  }
};

const shutdown = async (signal: string): Promise<void> => {
  console.log(`${signal} received. Shutting down gracefully...`);

  if (httpServer) {
    httpServer.close(async (error) => {
      if (error) {
        console.error("HTTP server shutdown error:", error);
        process.exitCode = 1;
      }

      try {
        await sequelize.close();
        console.log("Database connection closed.");
      } catch (shutdownError) {
        console.error("Database shutdown error:", shutdownError);
        process.exitCode = 1;
      }
    });
  } else {
    await sequelize.close().catch(() => undefined);
  }
};

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

void startServer();
