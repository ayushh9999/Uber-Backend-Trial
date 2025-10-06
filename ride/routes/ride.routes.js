// ==========================================
// RIDE SERVICE - API Routes
// ==========================================
// Defines all HTTP endpoints for ride-related operations

// Import Express and create router
const express = require('express');
const router = express.Router();

// Import authentication middleware (validates tokens by calling User/Captain services)
const authMiddleware = require('../middleware/auth.middleware');

// Import controller functions (business logic)
const rideController = require('../controller/ride.controller');

// ==========================================
// RIDE ROUTES
// ==========================================

// Create a new ride request (User/Passenger endpoint)
// POST /create-ride - Requires user JWT token
// Body: { pickup, destination }
// Publishes 'new-ride' event to RabbitMQ for captains to receive
router.post('/create-ride', authMiddleware.userAuth, rideController.createRide);

// Accept a ride request (Captain/Driver endpoint)
// PUT /accept-ride?rideId=<id> - Requires captain JWT token
// Query Param: rideId - The ID of the ride to accept
// Updates ride status to 'accepted' and publishes 'ride-accepted' event
router.put('/accept-ride', authMiddleware.captainAuth, rideController.acceptRide);

// Export router to be used in app.js
module.exports = router;