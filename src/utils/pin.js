const bcrypt = require("bcrypt");

const SALT_ROUNDS = 12;

// Hash user PIN
const hashPin = async (pin) => {
  return await bcrypt.hash(pin, SALT_ROUNDS);
};

// Compare submitted PIN with stored hash
const comparePin = async (pin, storedHash) => {
  return await bcrypt.compare(pin, storedHash);
};

module.exports = {
  hashPin,
  comparePin,
};
