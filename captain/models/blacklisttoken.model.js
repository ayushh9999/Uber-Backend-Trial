// ==========================================
// BLACKLIST TOKEN MODEL - Database Schema
// ==========================================
// Stores invalidated JWT tokens (used for logout functionality)

// Import Mongoose for schema definition
const mongoose = require('mongoose');

/**
 * Blacklist Token Schema Definition
 * When a captain logs out, their token is added to this blacklist
 * This prevents the token from being used again even if it hasn't expired
 */
const blacklistTokenSchema = new mongoose.Schema({
    // The JWT token string that has been invalidated
    token: {
        type: String,
        required: true // Token is mandatory
    },
    
    // Timestamp when the token was blacklisted
    createdAt: {
        type: Date,
        default: Date.now, // Set to current time by default
        expires: 3600 // Auto-delete this document after 3600 seconds (1 hour)
                     // This matches the JWT expiry time, so no need to keep it longer
    }
}, {
    // Automatically add createdAt and updatedAt timestamps
    timestamps: true
});

// Export the BlacklistToken model for use in controllers
// 'blacklisttoken' is the collection name in MongoDB
module.exports = mongoose.model('blacklisttoken', blacklistTokenSchema);