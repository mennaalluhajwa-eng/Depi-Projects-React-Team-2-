const { validateAiRequest } = require("../validators/ai.validator");
const { runAiOperation } = require("../services/ai.service");

/**
 * POST /api/ai (public for guest & authenticated users)
 */
async function handleAiRequest(req, res, next) {
  try {
    const validated = validateAiRequest(req.body);
    const data = await runAiOperation(validated);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  handleAiRequest,
};
