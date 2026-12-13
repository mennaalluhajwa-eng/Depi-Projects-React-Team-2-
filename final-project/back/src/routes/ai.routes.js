const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { handleAiRequest } = require("../controllers/ai.controller");

const router = express.Router();

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 15,
  standardHeaders: true,
  legacyHeaders: false,
  handler(_req, res) {
    return res.status(429).json({
      success: false,
      message: "Too many AI requests. Please wait a moment and try again.",
    });
  },
});

router.post("/", aiLimiter, handleAiRequest);

module.exports = router;
