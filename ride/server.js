// ==========================================
// RIDE SERVICE - HTTP Server
// ==========================================
// This file creates and starts the HTTP server for Ride Service

// Import Node.js HTTP module
const http = require('http');

// Import the configured Express app
const app = require('./app');

// ==========================================
// CREATE HTTP SERVER
// ==========================================
// Create HTTP server with Express app as request handler
const server = http.createServer(app);

// ==========================================
// START SERVER
// ==========================================
// Listen on port 3003 for incoming HTTP requests
// This makes the Ride Service accessible at http://localhost:3003
server.listen(3003, () => {
    console.log('Ride service is running on port 3003');
});