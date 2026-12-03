const mongoose = require("mongoose");
const User = require("../models/User");

const { verifyAccessToken } = require("../utils/token");

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Access token is required",
    });
  }

  const token = authHeader.split(" ")[1];

  let payload;

  try {
    payload = verifyAccessToken(token);

    if (!mongoose.isValidObjectId(payload.sub)) {
      throw new Error("Invalid user ID");
    }
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }

  try {
    const user = await User.findById(payload.sub);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "User account is unavailable",
      });
    }

    req.user = user;

    next();
  } catch (error) {
    console.error("Authentication failed");

    return res.status(500).json({
      success: false,
      message: "Unable to authenticate user",
    });
  }
};

module.exports = authenticate;
