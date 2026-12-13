const bcrypt = require("bcryptjs");
const { User } = require("../models/User");
const generateToken = require("../utils/generateToken");
const formatUser = require("../utils/formatUser");
const formatZodError = require("../utils/formatZodError");
const {
  registerSchema,
  loginSchema,
  mergeWithDefaultPreferences,
} = require("../validators/auth.validator");

const BCRYPT_SALT_ROUNDS = 12;

/**
 * POST /api/auth/register
 */
async function register(req, res, next) {
  try {
    const parsed = registerSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const { name, email, password, preferences } = parsed.data;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
    const mergedPreferences = mergeWithDefaultPreferences(preferences);

    const user = await User.create({
      name,
      email,
      passwordHash,
      preferences: mergedPreferences,
    });

    const token = generateToken(user.id);

    return res.status(201).json({
      success: true,
      data: {
        token,
        user: formatUser(user),
      },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: formatZodError(parsed.error),
      });
    }

    const { email, password } = parsed.data;

    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user.id);

    return res.status(200).json({
      success: true,
      data: {
        token,
        user: formatUser(user),
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
};
