// ==========================================
// CAPTAIN SERVICE - API Routes
// ==========================================
// Defines all HTTP endpoints for captain/driver-related operations

// Import Express and create router
const express = require('express');
const router = express.Router();

// Import controller functions (business logic)
const captainController = require('../controllers/captain.controller');

// Import authentication middleware (to protect routes)
const authMiddleware = require('../middleware/authMiddleware');

// ==========================================
// PUBLIC ROUTES (No Authentication Required)
// ==========================================

// Register a new captain/driver account
// POST /register - Body: { name, email, password }
router.post('/register', captainController.register);

// Login existing captain
// POST /login - Body: { email, password }
// Returns JWT token
router.post('/login', captainController.login);

// Logout captain (adds token to blacklist)
// GET /logout - Requires token in cookie or header
router.get('/logout', captainController.logout);

// ==========================================
// PROTECTED ROUTES (Authentication Required)
// ==========================================

// Get captain profile information
// GET /profile - Requires JWT token
// authMiddleware.captainAuth validates the token and adds captain to req.captain
router.get('/profile', authMiddleware.captainAuth, captainController.profile);

// Toggle captain availability status (online/offline)
// PATCH /toggle-availability - Requires JWT token
// Switches isAvailable between true and false
router.patch('/toggle-availability', authMiddleware.captainAuth, captainController.toggleAvailability);

// Wait for new ride requests (Long Polling)
// GET /new-ride - Requires JWT token
// This endpoint holds the connection open for up to 30 seconds waiting for ride requests
router.get('/new-ride', authMiddleware.captainAuth, captainController.waitForNewRide);

// Export router to be used in app.js
module.exports = router;