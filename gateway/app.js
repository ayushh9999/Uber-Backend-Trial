// ==========================================
// GATEWAY SERVICE - API Gateway
// ==========================================
// This service acts as a single entry point for all client requests
// It routes requests to appropriate microservices based on URL path

// Import required modules
const express = require('express'); // Web framework for Node.js
const expressProxy = require('express-http-proxy'); // Proxy middleware to forward requests

// Initialize Express application
const app = express();

// ==========================================
// ROUTE CONFIGURATION - Proxy Setup
// ==========================================
// Each route forwards requests to its respective microservice

// User Service Routes: Handles user authentication and profiles
// All requests to /user/* are forwarded to User Service on port 3001
app.use('/user', expressProxy('http://localhost:3001'));

// Captain Service Routes: Handles driver/captain operations
// All requests to /captain/* are forwarded to Captain Service on port 3002
app.use('/captain', expressProxy('http://localhost:3002'));

// Ride Service Routes: Handles ride creation and management
// All requests to /ride/* are forwarded to Ride Service on port 3003
app.use('/ride', expressProxy('http://localhost:3003'));

// ==========================================
// START SERVER
// ==========================================
// Listen on port 3000 for incoming requests
app.listen(3000, () => {
    console.log('Gateway server listening on port 3000');
});