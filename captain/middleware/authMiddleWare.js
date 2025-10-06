// ==========================================
// CAPTAIN SERVICE - Authentication Middleware
// ==========================================
// Protects routes by validating JWT tokens

// Import required modules
const jwt = require('jsonwebtoken'); // For verifying JWT tokens
const captainModel = require('../models/captain.model'); // To fetch captain from database
const blacklisttokenModel = require('../models/blacklisttoken.model'); // To check if token is invalidated

/**
 * Captain Authentication Middleware
 * Validates JWT token and attaches captain object to request
 * 
 * Flow:
 * 1. Extract token from cookie or Authorization header
 * 2. Check if token is blacklisted (logged out)
 * 3. Verify token signature and expiry
 * 4. Fetch captain from database
 * 5. Attach captain to request object
 * 6. Call next() to proceed to route handler
 */
module.exports.captainAuth = async (req, res, next) => {
    try {
        // Extract JWT token from cookies or Authorization header
        // Format: "Bearer <token>" in header
        const token = req.cookies.token || req.headers.authorization.split(' ')[1];

        // If no token found, captain is not authenticated
        if (!token) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Check if token has been blacklisted (captain logged out)
        const isBlacklisted = await blacklisttokenModel.find({ token });

        if (isBlacklisted.length) {
            // Token is blacklisted, reject the request
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Verify token signature and decode payload
        // Throws error if token is invalid or expired
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch captain from database using ID from token payload
        const captain = await captainModel.findById(decoded.id);

        if (!captain) {
            // Captain not found in database
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Attach captain object to request for use in route handlers
        req.captain = captain;

        // Proceed to next middleware or route handler
        next();
    } catch (error) {
        // Handle any errors (invalid token, database error, etc.)
        res.status(500).json({ message: error.message });
    }
};