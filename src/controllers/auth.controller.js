const Otp = require("../models/otp");
const { createOtp } = require("../services/otp.service");
const { sendEmailOtp } = require("../services/email.service");
const { sendSmsOtp } = require("../services/sms.service");
const { hashOtp } = require("../utils/otp");
const { verifyOtp } = require("../services/otp.service");
const { reserveLoginAttempt } = require("../services/loginAttempt.service");
const mongoose = require("mongoose");

const UsedRegistrationToken = require("../models/UsedRegistrationToken");

const {
  generateRegistrationToken,
  generateAccessToken,
} = require("../utils/token");

const User = require("../models/User");

const { hashPin, comparePin } = require("../utils/pin");

//To request or resend signup OTP
const requestOtp = async (req, res) => {
  // console.log("1. OTP Controller reached");
  const { email, phoneNumber } = req.body;

  const identifier = email || phoneNumber;
  const channel = email ? "email" : "phone";
  const purpose = "signup";

  let otp;

  try {
    // console.log("2. Generating and storing OTP");

    otp = await createOtp(identifier, channel, purpose);

    // console.log("3. OTP Stored successfully");

    if (channel === "email") {
      // console.log("4. sending email OTP");
      await sendEmailOtp(identifier, otp);
    } else {
      console.log("4. sending MOCK SMS OTP");
      await sendSmsOtp(identifier, otp);
    }

    // console.log("5. OTP sent successfully");
    return res.status(200).json({
      success: true,
      message:
        channel === "email"
          ? "Verification code sent to your email"
          : "Phone verification code generated",
      channel,
      expiresIn: Number(process.env.OTP_EXPIRATION_TIME || 5) * 60,
    });
  } catch (error) {
    if (error.message === "Please wait before requesting a new OTP") {
      return res.status(429).json({
        success: false,
        message: error.message,
      });
    }

    // Invalidate the generated OTP if delivery fails
    if (otp) {
      try {
        await Otp.deleteOne({
          identifier,
          channel,
          purpose,
          otpHash: hashOtp(otp, identifier, purpose),
          isUsed: false,
        });
      } catch {
        console.error("OTP cleanup failed");
      }
    }
    console.error("OTP request failed");
    return res.status(500).json({
      success: false,
      message: "Unable to deliver OTP. Please try again later.",
    });
  }
};

// Verify signup OTP
const verifySignupOtp = async (req, res) => {
  const { email, phoneNumber, otp } = req.body;

  const identifier = email || phoneNumber;
  const channel = email ? "email" : "phone";

  try {
    await verifyOtp(identifier, channel, otp, "signup");

    const registrationToken = generateRegistrationToken(identifier, channel);

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
      registrationToken,
    });
  } catch (error) {
    const otpErrors = [
      "Invalid or already used OTP",
      "OTP has expired",
      "Maximum verification attempts exceeded",
      "Incorrect OTP",
      "OTP is no longer valid",
    ];

    if (otpErrors.includes(error.message)) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("OTP verification failed");

    return res.status(500).json({
      success: false,
      message: "Unable to verify OTP",
    });
  }
};

// Complete user registration
const register = async (req, res) => {
  const { fullName, role, pin } = req.body;

  const { identifier, channel, jti, exp } = req.registration;

  let session;

  try {
    const identifierQuery =
      channel === "email" ? { email: identifier } : { phoneNumber: identifier };

    const pinHash = await hashPin(pin);

    let user;

    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      const usedToken = await UsedRegistrationToken.findOne({
        tokenId: jti,
      }).session(session);

      if (usedToken) {
        throw new Error("REGISTRATION_TOKEN_ALREADY_USED");
      }

      if (exp * 1000 <= Date.now()) {
        throw new Error("REGISTRATION_TOKEN_EXPIRED");
      }

      const existingUser = await User.findOne(identifierQuery).session(session);

      if (existingUser) {
        throw new Error("ACCOUNT_EXISTS");
      }

      await UsedRegistrationToken.create(
        [
          {
            tokenId: jti,
            expiresAt: new Date(exp * 1000),
          },
        ],
        { session },
      );

      const users = await User.create(
        [
          {
            fullName,
            ...identifierQuery,
            pinHash,
            roles: [role],
            activeRole: role,
            isEmailVerified: channel === "email",
            isPhoneVerified: channel === "phone",
          },
        ],
        { session },
      );

      user = users[0];
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        roles: user.roles,
        activeRole: user.activeRole,
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified,
      },
    });
  } catch (error) {
    if (error.message === "TOKEN_ALREADY_USED") {
      return res.status(409).json({
        success: false,
        message: "Registration token already used",
      });
    }

    if (error.message === "TOKEN_EXPIRED") {
      return res.status(401).json({
        success: false,
        message: "Registration token expired",
      });
    }

    if (error.message === "ACCOUNT_EXISTS" || error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Account already exists or token already used",
      });
    }

    console.error("Registration failed");

    return res.status(500).json({
      success: false,
      message: "Unable to complete registration",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// Login user
const login = async (req, res) => {
  const { email, phoneNumber, pin } = req.body;

  try {
    const identifierQuery = email ? { email } : { phoneNumber };

    const user = await User.findOne(identifierQuery).select("+pinHash");

    if (!user || !user.isActive || !user.pinHash) {
      return res.status(401).json({
        success: false,
        message: "Invalid login credentials",
      });
    }

    const isVerified = email ? user.isEmailVerified : user.isPhoneVerified;

    if (!isVerified) {
      return res.status(401).json({
        success: false,
        message: "Invalid login credentials",
      });
    }

    const allowed = await reserveLoginAttempt(user._id);

    if (!allowed) {
      return res.status(429).json({
        success: false,
        message: "Too many login attempts. Please try again later.",
      });
    }

    const isPinCorrect = await comparePin(pin, user.pinHash);

    if (!isPinCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid login credentials",
      });
    }

    const accessToken = generateAccessToken(user);

    await User.updateOne(
      { _id: user._id },
      { $set: { lastLogin: new Date() } },
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      accessToken,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        roles: user.roles,
        activeRole: user.activeRole,
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified,
      },
    });
  } catch (error) {
    console.error("Login failed");

    return res.status(500).json({
      success: false,
      message: "Unable to complete login",
    });
  }
};

// Get authenticated user profile
const getMe = (req, res) => {
  const user = req.user;

  return res.status(200).json({
    success: true,
    message: "User profile retrieved successfully",
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      roles: user.roles,
      activeRole: user.activeRole,
      isEmailVerified: user.isEmailVerified,
      isPhoneVerified: user.isPhoneVerified,
      isActive: user.isActive,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
    },
  });
};

// Switch active user role
const switchRole = async (req, res) => {
  const { role } = req.body;
  const user = req.user;

  try {
    if (!user.roles.includes(role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this role",
      });
    }

    const updatedUser = await User.findOneAndUpdate(
      {
        _id: user._id,
        isActive: true,
        roles: role,
      },
      {
        $set: { activeRole: role },
      },
      {
        returnDocument: "after",
      },
    );

    if (!updatedUser) {
      return res.status(403).json({
        success: false,
        message: "Unable to switch to this role",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Role switched successfully",
      user: {
        id: updatedUser._id,
        fullName: updatedUser.fullName,
        roles: updatedUser.roles,
        activeRole: updatedUser.activeRole,
      },
    });
  } catch (error) {
    console.error("Role switching failed");

    return res.status(500).json({
      success: false,
      message: "Unable to switch role",
    });
  }
};

module.exports = {
  requestOtp,
  verifySignupOtp,
  register,
  login,
  getMe,
  switchRole,
};
