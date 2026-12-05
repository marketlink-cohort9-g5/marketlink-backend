const express = require("express");
const rateLimit = require("express-rate-limit");

const validate = require("../middleware/validate");

const authenticate = require("../middleware/auth");
// const authorize = require("../middleware/authorize");

const {
  requestOtpSchema,
  verifyOtpSchema,
  registerSchema,
  loginSchema,
  switchRoleSchema,
} = require("../validators/auth.validator");

const {
  requestOtp,
  verifySignupOtp,
  register,
  login,
  getMe,
  switchRole,
} = require("../controllers/auth.controller");

const registrationAuth = require("../middleware/registrationAuth");

const router = express.Router();

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many OTP requests. Try again later.",
  },
});

const verifyOtpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many OTP verification attempts. Try again later.",
  },
});

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts",
  },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: "Too many login attempts. Try again later.",
  },
});

router.post("/request-otp", otpLimiter, validate(requestOtpSchema), requestOtp);

router.post("/resend-otp", otpLimiter, validate(requestOtpSchema), requestOtp);

router.post(
  "/verify-otp",
  verifyOtpLimiter,
  validate(verifyOtpSchema),
  verifySignupOtp,
);

router.post(
  "/register",
  registerLimiter,
  registrationAuth,
  validate(registerSchema),
  register,
);

router.post("/login", loginLimiter, validate(loginSchema), login);

router.get("/me", authenticate, getMe);

router.post(
  "/switch-role",
  authenticate,
  validate(switchRoleSchema),
  switchRole,
);

// Temporary development authorization tests
// if (process.env.NODE_ENV === "development") {
//   router.get(
//     "/test-retailer",
//     authenticate,
//     authorize("retailer"),
//     (req, res) => {
//       res.status(200).json({
//         success: true,
//         message: "Retailer access granted",
//       });
//     },
//   );

//   router.get(
//     "/test-wholesaler",
//     authenticate,
//     authorize("wholesaler"),
//     (req, res) => {
//       res.status(200).json({
//         success: true,
//         message: "Wholesaler access granted",
//       });
//     },
//   );

//   router.get("/test-admin", authenticate, authorize("admin"), (req, res) => {
//     res.status(200).json({
//       success: true,
//       message: "Admin access granted",
//     });
//   });
// }

module.exports = router;
