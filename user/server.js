// ==========================================
// USER SERVICE - HTTP Server
// ==========================================
// This file creates and starts the HTTP server for User Service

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
// Listen on port 3001 for incoming HTTP requests
// This makes the User Service accessible at http://localhost:3001
server.listen(3001, () => {
    console.log('User service is running on port 3001');
});