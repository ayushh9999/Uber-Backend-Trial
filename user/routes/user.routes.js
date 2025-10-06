// ==========================================
// USER SERVICE - API Routes
// ==========================================
// Defines all HTTP endpoints for user-related operations

// Import Express and create router
const express = require('express');
const router = express.Router();

// Import controller functions (business logic)
const userController = require('../controllers/user.controller');

// Import authentication middleware (to protect routes)
const authMiddleware = require('../middleware/authMiddleware');

// ==========================================
// PUBLIC ROUTES (No Authentication Required)
// ==========================================

// Register a new user account
// POST /register - Body: { name, email, password }
router.post('/register', userController.register);

// Login existing user
// POST /login - Body: { email, password }
// Returns JWT token
router.post('/login', userController.login);

// Logout user (adds token to blacklist)
// GET /logout - Requires token in cookie or header
router.get('/logout', userController.logout);

// ==========================================
// PROTECTED ROUTES (Authentication Required)
// ==========================================

// Get user profile information
// GET /profile - Requires JWT token
// authMiddleware.userAuth validates the token and adds user to req.user
router.get('/profile', authMiddleware.userAuth, userController.profile);

// Wait for ride acceptance notification (Long Polling)
// GET /accepted-ride - Requires JWT token
// This endpoint holds the connection open for up to 30 seconds waiting for ride acceptance
router.get('/accepted-ride', authMiddleware.userAuth, userController.acceptedRide);

// Export router to be used in app.js
module.exports = router;