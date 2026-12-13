const env = require("../config/env");

/**
 * Handles requests to undefined routes by forwarding a 404 error.
 */
function notFoundHandler(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

/**
 * Centralized Express error-handling middleware.
 */
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal server error";

  if (err.code === 11000) {
    statusCode = 409;
    message = "An account with this email already exists";
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    const first = Object.values(err.errors || {})[0];
    message = first?.message || "Validation failed";
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid identifier format";
  }

  if (statusCode >= 500 && env.nodeEnv === "production") {
    message = "Internal server error";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(env.nodeEnv === "development" && err.stack ? { stack: err.stack } : {}),
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
