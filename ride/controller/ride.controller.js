// ==========================================
// RIDE SERVICE - Controller (Business Logic)
// ==========================================
// Handles ride creation and acceptance
// This service acts as a coordinator between users and captains

// Import ride model and RabbitMQ functions
const rideModel = require('../models/ride.model');
const { subscribeToQueue, publishToQueue } = require('../service/rabbit');

/**
 * Create a new ride request (User endpoint)
 * POST /create-ride (Protected - User Auth Required)
 * Body: { pickup, destination }
 * 
 * Flow:
 * 1. User submits ride request with pickup and destination
 * 2. Create ride document with status 'requested'
 * 3. Publish 'new-ride' event to RabbitMQ
 * 4. Captain Service receives event and notifies all online captains
 * 5. Return ride object to user
 */
module.exports.createRide = async (req, res, next) => {
    // Extract pickup and destination from request body
    const { pickup, destination } = req.body;

    // Create new ride object
    // user: Set from req.user._id (added by authMiddleware)
    // captain: Not set yet (will be assigned when captain accepts)
    // status: Defaults to 'requested' (as defined in model)
    const newRide = new rideModel({
        user: req.user._id,
        pickup,
        destination
    });

    // Save ride to database
    await newRide.save();
    
    // Publish new ride event to RabbitMQ
    // Captain Service is listening to 'new-ride' queue
    // All online captains will be notified about this ride
    publishToQueue("new-ride", JSON.stringify(newRide));
    
    // Return created ride object to user
    res.send(newRide);
};

/**
 * Accept a ride request (Captain endpoint)
 * PUT /accept-ride?rideId=<id> (Protected - Captain Auth Required)
 * Query Param: rideId - ID of the ride to accept
 * 
 * Flow:
 * 1. Captain selects a ride to accept
 * 2. Update ride status to 'accepted' and assign captain
 * 3. Publish 'ride-accepted' event to RabbitMQ
 * 4. User Service receives event and notifies the user
 * 5. Return updated ride object to captain
 */
module.exports.acceptRide = async (req, res, next) => {
    // Extract ride ID from query parameters
    const { rideId } = req.query;
    
    // Find ride by ID in database
    const ride = await rideModel.findById(rideId);
    
    if (!ride) {
        // Ride not found (invalid ID or already deleted)
        return res.status(404).json({ message: 'Ride not found' });
    }

    // Update ride status to 'accepted'
    // In a real app, you'd also set: ride.captain = req.captain._id
    ride.status = 'accepted';
    
    // Save updated ride to database
    await ride.save();
    
    // Publish ride acceptance event to RabbitMQ
    // User Service is listening to 'ride-accepted' queue
    // The user who requested this ride will be notified
    publishToQueue("ride-accepted", JSON.stringify(ride));
    
    // Return updated ride object to captain
    res.send(ride);
};