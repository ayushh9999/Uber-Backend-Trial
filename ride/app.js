// ==========================================
// RIDE SERVICE - Application Setup
// ==========================================
// This service handles ride creation, acceptance, and status management
// It coordinates between users and captains through RabbitMQ messaging

// Load environment variables from .env file (contains DB URL, JWT secret, etc.)
const dotenv = require('dotenv');
dotenv.config();

// Import required modules
const express = require('express'); // Web framework
const app = express(); // Initialize Express app
const connect = require('./db/db'); // Database connection function
const cookieParser = require('cookie-parser'); // Parse cookies from requests
const rideRoutes = require('./routes/ride.routes'); // Ride API routes
const rabbitMq = require('./service/rabbit'); // RabbitMQ message queue service

// ==========================================
// DATABASE & MESSAGE QUEUE CONNECTION
// ==========================================
// Connect to MongoDB database
connect();

// Connect to RabbitMQ for publishing ride events to other services
rabbitMq.connect();

// ==========================================
// MIDDLEWARE CONFIGURATION
// ==========================================
// Parse incoming JSON payloads (for POST/PUT requests)
app.use(express.json());

// Parse URL-encoded data (for form submissions)
app.use(express.urlencoded({ extended: true }));

// Parse cookies from request headers (for JWT token in cookies)
app.use(cookieParser());

// ==========================================
// ROUTES
// ==========================================
// Mount ride routes at root path
// Endpoints: create-ride (POST), accept-ride (PUT)
app.use('/', rideRoutes);

// Export app for use in server.js
module.exports = app;