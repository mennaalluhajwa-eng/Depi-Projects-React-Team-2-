const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { extractUrl } = require("../controllers/document.controller");

const router = express.Router();

const extractUrlLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler(_req, res) {
    return res.status(429).json({
      success: false,
      message: "Too many URL extraction requests. Please wait a moment and try again.",
    });
  },
});

router.post("/extract-url", extractUrlLimiter, extractUrl);

module.exports = router;
