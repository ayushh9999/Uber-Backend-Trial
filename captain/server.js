// ==========================================
// CAPTAIN SERVICE - HTTP Server
// ==========================================
// This file creates and starts the HTTP server for Captain Service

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
// Listen on port 3002 for incoming HTTP requests
// This makes the Captain Service accessible at http://localhost:3002
server.listen(3002, () => {
    console.log('Captain service is running on port 3002');
});