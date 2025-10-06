// ==========================================
// USER SERVICE - Authentication Middleware
// ==========================================
// Protects routes by validating JWT tokens

// Import required modules
const jwt = require('jsonwebtoken'); // For verifying JWT tokens
const userModel = require('../models/user.model'); // To fetch user from database
const blacklisttokenModel = require('../models/blacklisttoken.model'); // To check if token is invalidated

/**
 * User Authentication Middleware
 * Validates JWT token and attaches user object to request
 * 
 * Flow:
 * 1. Extract token from cookie or Authorization header
 * 2. Check if token is blacklisted (logged out)
 * 3. Verify token signature and expiry
 * 4. Fetch user from database
 * 5. Attach user to request object
 * 6. Call next() to proceed to route handler
 */
module.exports.userAuth = async (req, res, next) => {
    try {
        // Extract JWT token from cookies or Authorization header
        // Format: "Bearer <token>" in header
        const token = req.cookies.token || req.headers.authorization.split(' ')[1];

        // If no token found, user is not authenticated
        if (!token) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Check if token has been blacklisted (user logged out)
        const isBlacklisted = await blacklisttokenModel.find({ token });

        if (isBlacklisted.length) {
            // Token is blacklisted, reject the request
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Verify token signature and decode payload
        // Throws error if token is invalid or expired
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch user from database using ID from token payload
        const user = await userModel.findById(decoded.id);

        if (!user) {
            // User not found in database
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Attach user object to request for use in route handlers
        req.user = user;

        // Proceed to next middleware or route handler
        next();
    } catch (error) {
        // Handle any errors (invalid token, database error, etc.)
        res.status(500).json({ message: error.message });
    }
};