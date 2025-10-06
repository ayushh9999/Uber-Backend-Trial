// ==========================================
// USER MODEL - Database Schema
// ==========================================
// Defines the structure of User documents in MongoDB

// Import Mongoose for schema definition
const mongoose = require('mongoose');

/**
 * User Schema Definition
 * Represents a passenger/rider in the ride-sharing system
 */
const userSchema = new mongoose.Schema({
    // User's full name
    name: {
        type: String,
        required: true // Name is mandatory
    },
    
    // User's email address (used for login)
    email: {
        type: String,
        unique: true, // No two users can have the same email
        required: true, // Email is mandatory
    },
    
    // User's hashed password
    password: {
        type: String,
        required: true, // Password is mandatory
        select: false, // Don't return password by default in queries (security)
    }
});

// Export the User model for use in controllers
// 'user' is the collection name in MongoDB
module.exports = mongoose.model('user', userSchema);