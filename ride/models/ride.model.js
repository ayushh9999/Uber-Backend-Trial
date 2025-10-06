// ==========================================
// RIDE MODEL - Database Schema
// ==========================================
// Defines the structure of Ride documents in MongoDB

// Import Mongoose for schema definition
const mongoose = require('mongoose');

/**
 * Ride Schema Definition
 * Represents a ride request/booking in the system
 */
const rideSchema = new mongoose.Schema({
    // Captain/Driver ID (assigned when ride is accepted)
    captain: {
        type: mongoose.Schema.Types.ObjectId, // Reference to Captain document
        // Not required initially - assigned when captain accepts the ride
    },
    
    // User/Passenger ID (the person requesting the ride)
    user: {
        type: mongoose.Schema.Types.ObjectId, // Reference to User document
        required: true // Every ride must have a user
    },
    
    // Pickup location/address
    pickup: {
        type: String,
        required: true // Pickup location is mandatory
    },
    
    // Destination location/address
    destination: {
        type: String,
        required: true // Destination is mandatory
    },
    
    // Current status of the ride
    status: {
        type: String,
        // Allowed values: requested -> accepted -> started -> completed
        enum: ['requested', 'accepted', 'started', 'completed'],
        default: 'requested' // New rides start with 'requested' status
    },
}, {
    // Automatically add createdAt and updatedAt timestamps
    timestamps: true
});

// Export the Ride model for use in controllers
// 'ride' is the collection name in MongoDB
module.exports = mongoose.model('ride', rideSchema);