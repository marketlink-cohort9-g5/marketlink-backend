const Joi = require("joi");

const identifierFields = {
  email: Joi.string().email().trim().lowercase(),

  phoneNumber: Joi.string()
    .trim()
    .pattern(/^\+234[789]\d{9}$/),
};

// Request OTP
const requestOtpSchema = Joi.object({
  ...identifierFields,
}).xor("email", "phoneNumber");

// Verify OTP
const verifyOtpSchema = Joi.object({
  ...identifierFields,

  otp: Joi.string()
    .pattern(/^\d{6}$/)
    .required(),
}).xor("email", "phoneNumber");

// Complete registration
const registerSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(100).required(),

  role: Joi.string().valid("retailer", "wholesaler").required(),

  pin: Joi.string()
    .pattern(/^\d{4}$/)
    .required(),
});

// Login
const loginSchema = Joi.object({
  ...identifierFields,

  pin: Joi.string()
    .pattern(/^\d{4}$/)
    .required(),
}).xor("email", "phoneNumber");

// Switch role
const switchRoleSchema = Joi.object({
  role: Joi.string().valid("retailer", "wholesaler").required(),
});

module.exports = {
  requestOtpSchema,
  verifyOtpSchema,
  registerSchema,
  loginSchema,
  switchRoleSchema,
};
