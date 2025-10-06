// ==========================================
// USER SERVICE - Controller (Business Logic)
// ==========================================
// Handles all user-related operations: registration, login, logout, profile, ride notifications

// Import required modules and models
const userModel = require('../models/user.model'); // User database model
const blacklisttokenModel = require('../models/blacklisttoken.model'); // Blacklist token model
const bcrypt = require('bcrypt'); // For password hashing
const jwt = require('jsonwebtoken'); // For creating JWT tokens
const { subscribeToQueue } = require('../service/rabbit'); // RabbitMQ subscription
const EventEmitter = require('events'); // Node.js event emitter for internal events

// Create event emitter for handling ride acceptance events
// This is used for long polling - emits events when ride is accepted
const rideEventEmitter = new EventEmitter();

/**
 * Register a new user
 * POST /register
 * Body: { name, email, password }
 * 
 * Steps:
 * 1. Check if user already exists with this email
 * 2. Hash the password using bcrypt
 * 3. Create and save new user to database
 * 4. Generate JWT token
 * 5. Set token in cookie and return response
 */
module.exports.register = async (req, res) => {
    try {
        // Extract user details from request body
        const { name, email, password } = req.body;
        
        // Check if user with this email already exists
        const user = await userModel.findOne({ email });

        if (user) {
            // User already exists, cannot register again
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash the password with bcrypt (10 rounds of salting)
        // Never store plain text passwords in database!
        const hash = await bcrypt.hash(password, 10);
        
        // Create new user object with hashed password
        const newUser = new userModel({ name, email, password: hash });

        // Save user to database
        await newUser.save();

        // Create JWT token with user ID as payload
        // Token expires in 1 hour
        const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        // Set token in cookie for browser-based clients
        res.cookie('token', token);

        // Remove password from response object (security)
        delete newUser._doc.password;

        // Send success response with token and user data
        res.send({ token, newUser });
    } catch (error) {
        // Handle any errors (validation, database, etc.)
        res.status(500).json({ message: error.message });
    }
};

/**
 * Login existing user
 * POST /login
 * Body: { email, password }
 * 
 * Steps:
 * 1. Find user by email (include password field)
 * 2. Compare provided password with hashed password
 * 3. Generate JWT token if credentials valid
 * 4. Set token in cookie and return response
 */
module.exports.login = async (req, res) => {
    try {
        // Extract credentials from request body
        const { email, password } = req.body;
        
        // Find user by email and include password field
        // .select('+password') is needed because password has select: false in schema
        const user = await userModel
            .findOne({ email })
            .select('+password');

        if (!user) {
            // User not found
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // Compare provided password with hashed password in database
        // bcrypt.compare() handles the hashing and comparison
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            // Password doesn't match
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // Create JWT token with user ID as payload
        // Token expires in 1 hour
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        // Remove password from response object (security)
        delete user._doc.password;

        // Set token in cookie for browser-based clients
        res.cookie('token', token);

        // Send success response with token and user data
        res.send({ token, user });

    } catch (error) {
        // Handle any errors
        res.status(500).json({ message: error.message });
    }
};

/**
 * Logout user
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
        res.send({ message: 'User logged out successfully' });
    } catch (error) {
        // Handle any errors
        res.status(500).json({ message: error.message });
    }
};

/**
 * Get user profile
 * GET /profile (Protected Route)
 * 
 * Returns the user object that was attached to req.user by authMiddleware
 */
module.exports.profile = async (req, res) => {
    try {
        // req.user is set by authMiddleware after token validation
        // Simply return the user object
        res.send(req.user);
    } catch (error) {
        // Handle any errors
        res.status(500).json({ message: error.message });
    }
};

/**
 * Wait for ride acceptance notification (Long Polling)
 * GET /accepted-ride (Protected Route)
 * 
 * This endpoint implements long polling:
 * - Client makes request and connection stays open
 * - Server waits for 'ride-accepted' event (up to 30 seconds)
 * - When event occurs, server sends response and closes connection
 * - If no event in 30 seconds, returns 204 (No Content)
 * 
 * Flow:
 * 1. Captain accepts ride in Ride Service
 * 2. Ride Service publishes 'ride-accepted' to RabbitMQ
 * 3. User Service receives message and emits internal event
 * 4. This handler receives event and sends response to client
 */
module.exports.acceptedRide = async (req, res) => {
    // Register one-time listener for 'ride-accepted' event
    // .once() ensures listener is removed after first event
    rideEventEmitter.once('ride-accepted', (data) => {
        // Send ride acceptance data to client
        res.send(data);
    });

    // Set timeout for long polling (30 seconds)
    // If no ride accepted in 30 seconds, close connection
    setTimeout(() => {
        // Send 204 No Content (no ride accepted yet)
        res.status(204).send();
    }, 30000);
};

// ==========================================
// RABBITMQ MESSAGE LISTENER
// ==========================================
// Subscribe to 'ride-accepted' queue
// When Ride Service publishes ride acceptance, this callback is executed
subscribeToQueue('ride-accepted', async (msg) => {
    // Parse JSON message from RabbitMQ
    const data = JSON.parse(msg);
    
    // Emit internal event to notify waiting clients
    // This triggers the rideEventEmitter.once() listener above
    rideEventEmitter.emit('ride-accepted', data);
});