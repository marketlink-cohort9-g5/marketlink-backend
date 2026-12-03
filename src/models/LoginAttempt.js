const mongoose = require('mongoose');

const loginAttemptSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User'
        },
        windowStart: {
            type: Date,
            required: true
        },
        attempts: {
            type: Number,
            default: 0
        },
        expiresAt: {
            type: Date,
            required: true
        }
    },
    {
        timestamps: true
    }
);

loginAttemptSchema.index(
    { userId: 1, windowStart: 1 },
    { unique: true }
);

loginAttemptSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

module.exports = mongoose.model(
    'LoginAttempt',
    loginAttemptSchema
);