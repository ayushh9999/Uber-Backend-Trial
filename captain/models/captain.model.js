// ==========================================
// CAPTAIN MODEL - Database Schema
// ==========================================
// Defines the structure of Captain documents in MongoDB

// Import Mongoose for schema definition
const mongoose = require('mongoose');

/**
 * Captain Schema Definition
 * Represents a driver/captain in the ride-sharing system
 * Note: Schema name should ideally be 'captainSchema' but keeping 'userSchema' for consistency
 */
const userSchema = new mongoose.Schema({
    // Captain's full name
    name: {
        type: String,
        required: true // Name is mandatory
    },
    
    // Captain's email address (used for login)
    email: {
        type: String,
        unique: true, // No two captains can have the same email
        required: true, // Email is mandatory
    },
    
    // Captain's hashed password
    password: {
        type: String,
        required: true, // Password is mandatory
        select: false, // Don't return password by default in queries (security)
    },
    
    // Availability status - whether captain is online and ready to accept rides
    isAvailable: {
        type: Boolean,
        default: false // By default, captain is offline when registered
    },
});

// Export the Captain model for use in controllers
// 'captain' is the collection name in MongoDB
module.exports = mongoose.model('captain', userSchema);