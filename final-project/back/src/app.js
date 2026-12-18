const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const env = require("./config/env");
const mongoose = require("mongoose");
const { connectDatabase } = require("./config/db");
const healthRoutes = require("./routes/health.routes");
const authRoutes = require("./routes/auth.routes");
const meRoutes = require("./routes/me.routes");
const preferencesRoutes = require("./routes/preferences.routes");
const documentRoutes = require("./routes/document.routes");
const aiRoutes = require("./routes/ai.routes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();
app.set("trust proxy", 1);

app.use(helmet());

const allowedOrigins = env.corsOrigin
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : false,
  })
);
app.use(express.json({ limit: "100kb" }));

app.use("/api", healthRoutes);
app.use(async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    try {
      await connectDatabase();
    } catch (err) {
      return next(err);
    }
  }
  next();
});
app.use("/api/auth", authRoutes);
app.use("/api/me", meRoutes);
app.use("/api/preferences", preferencesRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/ai", aiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
