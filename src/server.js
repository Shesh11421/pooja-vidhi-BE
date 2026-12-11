import "dotenv/config";
import mongoose from "mongoose";
import { app } from "./app.js";
import { connectToDatabase } from "./config/database.js";
import { getRequiredEnv } from "./config/env.js";

async function startServer() {
  getRequiredEnv("JWT_SECRET");
  const port = Number(process.env.PORT || 5000);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port");
  }

  if (getRequiredEnv("JWT_SECRET").length < 32) {
    console.warn("JWT_SECRET should be at least 32 characters before production use");
  }

  await connectToDatabase();

  const server = app.listen(port, () => {
    console.log(`API server listening on port ${port}`);
  });

  const shutdown = () => {
    server.close(() => {
      mongoose.disconnect().catch((error) => {
        console.error("MongoDB disconnect failed:", error.name);
        process.exitCode = 1;
      });
    });
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

startServer().catch((error) => {
  console.error("Backend startup failed:", error.name, error.message);
  process.exitCode = 1;
});
