const env = require("./config/env");
const { validateAuthConfig } = require("./config/env");
const { connectDatabase, disconnectDatabase } = require("./config/db");
const app = require("./app");

let server;

async function startServer() {
  try {
    validateAuthConfig();
    await connectDatabase();

    server = app.listen(env.port, () => {
      console.log(
        `Clarity Studio API listening on http://localhost:${env.port} (${env.nodeEnv})`
      );
    });

    server.on("error", async (err) => {
      console.error("Failed to start server:", err.message);
      await disconnectDatabase();
      process.exit(1);
    });
  } catch (err) {
    console.error("Server startup failed:", err.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDatabase();
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
