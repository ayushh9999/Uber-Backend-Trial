// ==========================================
// RIDE SERVICE - Authentication Middleware
// ==========================================
// Validates JWT tokens by calling User/Captain services
// This demonstrates inter-service communication in microservices

// Import required modules
const jwt = require('jsonwebtoken'); // For verifying JWT tokens
const axios = require('axios'); // For making HTTP requests to other services

/**
 * User Authentication Middleware
 * Validates user token by calling User Service
 * 
 * Flow:
 * 1. Extract token from cookie or Authorization header
 * 2. Verify token signature (quick check)
 * 3. Call User Service to validate and get user profile
 * 4. Attach user to request object
 * 5. Call next() to proceed to route handler
 * 
 * Note: This calls User Service via Gateway for validation
 */
module.exports.userAuth = async (req, res, next) => {
    try {
        // Extract JWT token from cookies or Authorization header
        // Format: "Bearer <token>" in header
        const token = req.cookies.token || req.headers.authorization.split(' ')[1];
        
        if (!token) {
            // No token provided
            return res.status(401).json({ message: 'Unauthorized' });
        }
        
        // Verify token signature and decode payload
        // This is a quick check before calling User Service
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Call User Service through Gateway to validate token and get user profile
        // This also checks if token is blacklisted
        const response = await axios.get(`${process.env.BASE_URL}/user/profile`, {
            headers: {
                Authorization: `Bearer ${token}` // Pass token to User Service
            }
        });

        // Get user data from response
        const user = response.data;

        if (!user) {
            // User not found or token invalid
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Attach user object to request for use in route handlers
        req.user = user;

        // Proceed to next middleware or route handler
        next();

    } catch (error) {
        // Handle any errors (invalid token, service unavailable, etc.)
        res.status(500).json({ message: error.message });
    }
};

/**
 * Captain Authentication Middleware
 * Validates captain token by calling Captain Service
 * 
 * Flow:
 * 1. Extract token from cookie or Authorization header
 * 2. Verify token signature (quick check)
 * 3. Call Captain Service to validate and get captain profile
 * 4. Attach captain to request object
 * 5. Call next() to proceed to route handler
 * 
 * Note: This calls Captain Service via Gateway for validation
 */
module.exports.captainAuth = async (req, res, next) => {
    try {
        // Extract JWT token from cookies or Authorization header
        // Format: "Bearer <token>" in header
        const token = req.cookies.token || req.headers.authorization.split(' ')[1];
        
        if (!token) {
            // No token provided
            return res.status(401).json({ message: 'Unauthorized' });
        }
        
        // Verify token signature and decode payload
        // This is a quick check before calling Captain Service
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Call Captain Service through Gateway to validate token and get captain profile
        // This also checks if token is blacklisted
        const response = await axios.get(`${process.env.BASE_URL}/captain/profile`, {
            headers: {
                Authorization: `Bearer ${token}` // Pass token to Captain Service
            }
        });

        // Get captain data from response
        const captain = response.data;

        if (!captain) {
            // Captain not found or token invalid
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Attach captain object to request for use in route handlers
        req.captain = captain;

        // Proceed to next middleware or route handler
        next();

    } catch (error) {
        // Handle any errors (invalid token, service unavailable, etc.)
        res.status(500).json({ message: error.message });
    }
};