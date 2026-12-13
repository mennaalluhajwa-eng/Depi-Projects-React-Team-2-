const express = require("express");
const authenticate = require("../middleware/auth.middleware");
const {
  getPreferences,
  updatePreferences,
  resetPreferences,
} = require("../controllers/preferences.controller");

const router = express.Router();

router.use(authenticate);

router.get("/", getPreferences);
router.put("/", updatePreferences);
router.post("/reset", resetPreferences);

module.exports = router;
