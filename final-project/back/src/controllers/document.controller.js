const { z } = require("zod");
const { extractFromUrl } = require("../services/urlExtractor.service");
const formatZodError = require("../utils/formatZodError");

const extractUrlSchema = z.object({
  url: z
    .string({ error: "URL is required" })
    .trim()
    .min(1, "URL is required")
    .max(2048, "URL is too long"),
});

/**
 * POST /api/documents/extract-url (public for guest & authenticated users)
 */
async function extractUrl(req, res, next) {
  try {
    const parsed = extractUrlSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const data = await extractFromUrl(parsed.data.url);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  extractUrl,
};
