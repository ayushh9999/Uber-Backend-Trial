// ==========================================
// CAPTAIN SERVICE - Controller (Business Logic)
// ==========================================
// Handles all captain-related operations: registration, login, logout, profile, availability, ride notifications

// Import required modules and models
const captainModel = require('../models/captain.model'); // Captain database model
const blacklisttokenModel = require('../models/blacklisttoken.model'); // Blacklist token model
const bcrypt = require('bcrypt'); // For password hashing
const jwt = require('jsonwebtoken'); // For creating JWT tokens
const { subscribeToQueue } = require('../service/rabbit'); // RabbitMQ subscription

// Array to store pending long polling requests
// When new ride is created, all pending requests get notified
const pendingRequests = [];

/**
 * Register a new captain
 * POST /register
 * Body: { name, email, password }
 * 
 * Steps:
 * 1. Check if captain already exists with this email
 * 2. Hash the password using bcrypt
 * 3. Create and save new captain to database
 * 4. Generate JWT token
 * 5. Set token in cookie and return response
 */
module.exports.register = async (req, res) => {
    try {
        // Extract captain details from request body
        const { name, email, password } = req.body;
        
        // Check if captain with this email already exists
        const captain = await captainModel.findOne({ email });

        if (captain) {
            // Captain already exists, cannot register again
            return res.status(400).json({ message: 'captain already exists' });
        }

        // Hash the password with bcrypt (10 rounds of salting)
        // Never store plain text passwords in database!
        const hash = await bcrypt.hash(password, 10);
        
        // Create new captain object with hashed password
        const newcaptain = new captainModel({ name, email, password: hash });

        // Save captain to database
        await newcaptain.save();

        // Create JWT token with captain ID as payload
        // Token expires in 1 hour
        const token = jwt.sign({ id: newcaptain._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        // Set token in cookie for browser-based clients
        res.cookie('token', token);

        // Remove password from response object (security)
        delete newcaptain._doc.password;

        // Send success response with token and captain data
        res.send({ token, newcaptain });
    } catch (error) {
        // Handle any errors (validation, database, etc.)
        res.status(500).json({ message: error.message });
    }
};

/**
 * Login existing captain
 * POST /login
 * Body: { email, password }
 * 
 * Steps:
 * 1. Find captain by email (include password field)
 * 2. Compare provided password with hashed password
 * 3. Generate JWT token if credentials valid
 * 4. Set token in cookie and return response
 */
module.exports.login = async (req, res) => {
    try {
        // Extract credentials from request body
        const { email, password } = req.body;
        
        // Find captain by email and include password field
        // .select('+password') is needed because password has select: false in schema
        const captain = await captainModel
            .findOne({ email })
            .select('+password');

        if (!captain) {
            // Captain not found
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // Compare provided password with hashed password in database
        // bcrypt.compare() handles the hashing and comparison
        const isMatch = await bcrypt.compare(password, captain.password);

        if (!isMatch) {
            // Password doesn't match
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // Create JWT token with captain ID as payload
        // Token expires in 1 hour
        const token = jwt.sign({ id: captain._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        // Remove password from response object (security)
        delete captain._doc.password;

        // Set token in cookie for browser-based clients
        res.cookie('token', token);

        // Send success response with token and captain data
        res.send({ token, captain });

    } catch (error) {
        // Handle any errors
        res.status(500).json({ message: error.message });
    }
};

/**
 * Logout captain
 * GET /logout
 * 
 * Steps:
 * 1. Get token from cookies
 * 2. Add token to blacklist (prevents reuse)
 * 3. Clear cookie
 * 4. Return success message
 */
module.exports.logout = async (req, res) => {
    try {
        // Extract token from cookies
        const token = req.cookies.token;
        
        // Add token to blacklist database
        // Token will auto-delete after 1 hour (matches JWT expiry)
        await blacklisttokenModel.create({ token });
        
        // Clear the token cookie from client
        res.clearCookie('token');
        
        // Send success response
        res.send({ message: 'captain logged out successfully' });
    } catch (error) {
        // Handle any errors
        res.status(500).json({ message: error.message });
    }
};

/**
 * Get captain profile
 * GET /profile (Protected Route)
 * 
 * Returns the captain object that was attached to req.captain by authMiddleware
 */
module.exports.profile = async (req, res) => {
    try {
        // req.captain is set by authMiddleware after token validation
        // Simply return the captain object
        res.send(req.captain);
    } catch (error) {
        console.log(error);
        // Handle any errors
        res.status(500).json({ message: error.message });
    }
};

/**
 * Toggle captain availability status
 * PATCH /toggle-availability (Protected Route)
 * 
 * Switches captain's isAvailable status between true and false
 * True = online and ready to accept rides
 * False = offline, not accepting rides
 */
module.exports.toggleAvailability = async (req, res) => {
    try {
        // Fetch captain from database using ID from authenticated request
        const captain = await captainModel.findById(req.captain._id);
        
        // Toggle availability (true <-> false)
        captain.isAvailable = !captain.isAvailable;
        
        // Save updated captain to database
        await captain.save();
        
        // Return updated captain object
        res.send(captain);
    } catch (error) {
        // Handle any errors
        res.status(500).json({ message: error.message });
    }
};

/**
 * Wait for new ride requests (Long Polling)
 * GET /new-ride (Protected Route)
 * 
 * This endpoint implements long polling:
 * - Client makes request and connection stays open
 * - Server waits for 'new-ride' event (up to 30 seconds)
 * - When event occurs, server sends response to ALL waiting captains
 * - If no event in 30 seconds, returns 204 (No Content)
 * 
 * Flow:
 * 1. User creates ride in Ride Service
 * 2. Ride Service publishes 'new-ride' to RabbitMQ
 * 3. Captain Service receives message
 * 4. All waiting captains get notified simultaneously
 */
module.exports.waitForNewRide = async (req, res) => {
    // Set timeout for long polling (30 seconds)
    // If no new ride in 30 seconds, close connection
    req.setTimeout(30000, () => {
        res.status(204).end(); // Send 204 No Content
    });

    // Add this response object to pending requests array
    // When new ride arrives, all responses in this array will be notified
    pendingRequests.push(res);
};

// ==========================================
// RABBITMQ MESSAGE LISTENER
// ==========================================
// Subscribe to 'new-ride' queue
// When Ride Service publishes new ride, this callback is executed
subscribeToQueue("new-ride", (data) => {
    // Parse JSON message from RabbitMQ
    const rideData = JSON.parse(data);

    // Send the new ride data to ALL pending requests (all waiting captains)
    // This notifies all captains about the new ride simultaneously
    pendingRequests.forEach(res => {
        res.json(rideData);
    });

    // Clear the pending requests array after notifying all
    // (Reset for next batch of waiting captains)
    pendingRequests.length = 0;
});