require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");
const User = require("./models/User");
const Otp = require("./models/otp");
const UsedRegistrationToken = require("./models/UsedRegistrationToken");
const LoginAttempt = require("./models/LoginAttempt");

const PORT = process.env.PORT || 5000;
const startServer = async () => {
  await connectDB();
  await User.init(); // Ensure indexes are created for User model
  await Otp.init(); // Ensure indexes are created for Otp model
  await UsedRegistrationToken.init(); // Ensure indexes are created for UsedRegistrationToken model

  app.listen(PORT, () => {
    console.log(`MarketLink server is running on port ${PORT}`);
  });
};

startServer();
