// ==========================================
// CAPTAIN SERVICE - Database Connection
// ==========================================
// This file handles MongoDB connection for Captain Service

// Import Mongoose (MongoDB ODM - Object Data Modeling library)
const mongoose = require('mongoose');

/**
 * Connect to MongoDB Database
 * Uses connection string from environment variable MONGO_URL
 * Each service has its own separate database for data isolation
 */
function connect() {
    // Attempt to connect to MongoDB
    mongoose.connect(process.env.MONGO_URL)
        .then(() => {
            // Connection successful
            console.log('Captain service connected to MongoDB');
        })
        .catch(err => {
            // Connection failed - log error
            console.log('MongoDB connection error:', err);
        });
}

// Export the connect function to be used in app.js
module.exports = connect;e = require('mongoose');


function connect() {
    mongoose.connect(process.env.MONGO_URL).then(() => {
        console.log('captain service connected to MongoDB');
    }).catch(err => {
        console.log(err);
    });
}


module.exports = connect;