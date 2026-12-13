const formatUser = require("../utils/formatUser");

/**
 * GET /api/me
 */
function getMe(req, res) {
  return res.status(200).json({
    success: true,
    data: {
      user: formatUser(req.user),
    },
  });
}

module.exports = {
  getMe,
};
