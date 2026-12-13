const { DEFAULT_PREFERENCES } = require("../models/User");
const formatUser = require("../utils/formatUser");
const formatZodError = require("../utils/formatZodError");
const { preferencesCompleteSchema } = require("../validators/preferences.validator");

/**
 * GET /api/preferences
 */
function getPreferences(req, res) {
  return res.status(200).json({
    success: true,
    data: {
      preferences: formatUser(req.user).preferences,
    },
  });
}

/**
 * PUT /api/preferences
 */
async function updatePreferences(req, res, next) {
  try {
    const parsed = preferencesCompleteSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    req.user.preferences = parsed.data;
    await req.user.save();

    return res.status(200).json({
      success: true,
      data: {
        preferences: formatUser(req.user).preferences,
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/preferences/reset
 */
async function resetPreferences(req, res, next) {
  try {
    req.user.preferences = structuredClone(DEFAULT_PREFERENCES);
    await req.user.save();

    return res.status(200).json({
      success: true,
      data: {
        preferences: formatUser(req.user).preferences,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getPreferences,
  updatePreferences,
  resetPreferences,
};
