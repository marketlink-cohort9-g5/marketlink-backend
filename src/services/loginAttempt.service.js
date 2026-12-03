const LoginAttempt = require("../models/LoginAttempt");

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

const reserveLoginAttempt = async (userId) => {
  const windowStart = new Date(Math.floor(Date.now() / WINDOW_MS) * WINDOW_MS);

  const expiresAt = new Date(windowStart.getTime() + WINDOW_MS);

  const filter = {
    userId,
    windowStart,
  };

  let record;

  try {
    record = await LoginAttempt.findOneAndUpdate(
      filter,
      {
        $inc: { attempts: 1 },
        $setOnInsert: { expiresAt },
      },
      {
        upsert: true,
        returnDocument: "after",
      },
    );
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    record = await LoginAttempt.findOneAndUpdate(
      filter,
      { $inc: { attempts: 1 } },
      { returnDocument: "after" },
    );
  }

  if (!record) {
    throw new Error("Unable to record login attempt");
  }

  return record.attempts <= MAX_ATTEMPTS;
};

module.exports = {
  reserveLoginAttempt,
};
