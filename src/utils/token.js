const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const generateRegistrationToken = (identifier, channel) => {
  if (!process.env.JWT_REGISTRATION_SECRET) {
    throw new Error("Registration secret is not configured");
  }

  return jwt.sign(
    {
      identifier,
      channel,
      purpose: "registration",
    },
    process.env.JWT_REGISTRATION_SECRET,
    {
      algorithm: "HS256",
      expiresIn: process.env.JWT_REGISTRATION_EXPIRES_IN || "10m",
      audience: "marketlink-registration",
      issuer: "marketlink",
      jwtid: crypto.randomUUID(),
    },
  );
};

const verifyRegistrationToken = (token) => {
  const payload = jwt.verify(token, process.env.JWT_REGISTRATION_SECRET, {
    algorithms: ["HS256"],
    audience: "marketlink-registration",
    issuer: "marketlink",
  });

  if (payload.purpose !== "registration") {
    throw new Error("Invalid registration token");
  }

  return payload;
};

// Generate login access token
const generateAccessToken = (user) => {
  if (!process.env.JWT_ACCESS_SECRET) {
    throw new Error("Access token secret is not configured");
  }

  return jwt.sign(
    {
      sub: user._id.toString(),
      purpose: "access",
    },
    process.env.JWT_ACCESS_SECRET,
    {
      algorithm: "HS256",
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "1h",
      audience: "marketlink-api",
      issuer: "marketlink",
    },
  );
};

// Verify login access token
const verifyAccessToken = (token) => {
  const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET, {
    algorithms: ["HS256"],
    audience: "marketlink-api",
    issuer: "marketlink",
  });

  if (payload.purpose !== "access" || !payload.sub) {
    throw new Error("Invalid access token");
  }

  return payload;
};

module.exports = {
  generateRegistrationToken,
  verifyRegistrationToken,
  generateAccessToken,
  verifyAccessToken,
};
