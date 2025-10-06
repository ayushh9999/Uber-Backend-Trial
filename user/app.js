// ==========================================
// USER SERVICE - Application Setup
// ==========================================
// This service handles user authentication, profiles, and ride notifications

// Load environment variables from .env file (contains DB URL, JWT secret, etc.)
const dotenv = require('dotenv');
dotenv.config();

// Import required modules
const express = require('express'); // Web framework
const app = express(); // Initialize Express app
const connect = require('./db/db'); // Database connection function
const userRoutes = require('./routes/user.routes'); // User API routes
const cookieParser = require('cookie-parser'); // Parse cookies from requests
const rabbitMq = require('./service/rabbit'); // RabbitMQ message queue service

// ==========================================
// DATABASE & MESSAGE QUEUE CONNECTION
// ==========================================
// Connect to MongoDB database
connect();

// Connect to RabbitMQ for inter-service communication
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
// Mount user routes at root path
// All user-related endpoints (register, login, profile, etc.) are defined in userRoutes
app.use('/', userRoutes);

// Export app for use in server.js
module.exports = app;