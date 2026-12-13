const express = require("express");
const authenticate = require("../middleware/auth.middleware");
const { getMe } = require("../controllers/me.controller");

const router = express.Router();

router.get("/", authenticate, getMe);

module.exports = router;
