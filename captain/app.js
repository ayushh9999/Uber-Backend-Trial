// ==========================================
// CAPTAIN SERVICE - Application Setup
// ==========================================
// This service handles captain/driver authentication, availability, and ride notifications

// Load environment variables from .env file (contains DB URL, JWT secret, etc.)
const dotenv = require('dotenv');
dotenv.config();

// Import required modules
const express = require('express'); // Web framework
const app = express(); // Initialize Express app
const connect = require('./db/db'); // Database connection function
const captainRoutes = require('./routes/captain.routes'); // Captain API routes
const cookieParser = require('cookie-parser'); // Parse cookies from requests
const rabbitMq = require('./service/rabbit'); // RabbitMQ message queue service

// ==========================================
// DATABASE & MESSAGE QUEUE CONNECTION
// ==========================================
// Connect to MongoDB database
connect();

// Connect to RabbitMQ for inter-service communication (receives ride requests)
rabbitMq.connect();

// ==========================================
// MIDDLEWARE CONFIGURATION
// ==========================================
// Parse incoming JSON payloads (for POST/PUT/PATCH requests)
app.use(express.json());

// Parse URL-encoded data (for form submissions)
app.use(express.urlencoded({ extended: true }));

// Parse cookies from request headers (for JWT token in cookies)
app.use(cookieParser());

// ==========================================
// ROUTES
// ==========================================
// Mount captain routes at root path
// All captain-related endpoints (register, login, profile, toggle availability, etc.)
app.use('/', captainRoutes);

// Export app for use in server.js
module.exports = app;