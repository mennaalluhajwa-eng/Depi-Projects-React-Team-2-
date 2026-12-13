const jwt = require("jsonwebtoken");
const env = require("../config/env");

/**
 * Generates a signed JWT for the given user ID.
 */
function generateToken(userId) {
  if (!env.jwtSecret) {
    const error = new Error("JWT_SECRET is not configured on the server");
    error.statusCode = 500;
    throw error;
  }

  return jwt.sign({ id: String(userId) }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

module.exports = generateToken;
