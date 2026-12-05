const { verifyRegistrationToken } = require("../utils/token");

const registrationAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Registration token is required",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = verifyRegistrationToken(token);

    if (!payload.identifier || !["email", "phone"].includes(payload.channel) || typeof payload.jti !== "string" || !payload.jti || !Number.isFinite(payload.exp)) {
      throw new Error("Invalid registration token");
    }

    req.registration = payload;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired registration token",
    });
  }
};

module.exports = registrationAuth;
