const mongoose = require("mongoose");
const env = require("./env");

let listenersRegistered = false;

function registerConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on("error", (err) => {
    console.error("MongoDB connection error:", err.message);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected");
  });
}

/**
 * Connects to the clarity_studio MongoDB database using MONGODB_URI.
 */
async function connectDatabase() {
  if (!env.mongodbUri) {
    throw new Error("MONGODB_URI is missing. Set it in your .env file.");
  }

  registerConnectionListeners();

  await mongoose.connect(env.mongodbUri, {
    dbName: "clarity_studio",
    serverSelectionTimeoutMS: 5000,
  });

  console.log(`Connected to MongoDB (database: ${mongoose.connection.name})`);
  return mongoose.connection;
}

/**
 * Cleanly closes the active MongoDB connection if open.
 */
async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
};
