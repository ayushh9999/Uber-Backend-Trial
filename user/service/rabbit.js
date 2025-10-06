// ==========================================
// USER SERVICE - RabbitMQ Message Queue
// ==========================================
// Handles message queue operations for inter-service communication
// This service SUBSCRIBES to ride-accepted events from Ride Service

// Import RabbitMQ client library
const amqp = require('amqplib');

// Get RabbitMQ connection URL from environment variables
const RABBITMQ_URL = process.env.RABBIT_URL;

// Global variables to store connection and channel
let connection, channel;

/**
 * Connect to RabbitMQ Server
 * Establishes connection and creates a communication channel
 */
async function connect() {
    // Connect to RabbitMQ server
    connection = await amqp.connect(RABBITMQ_URL);
    
    // Create a channel for sending/receiving messages
    channel = await connection.createChannel();
    
    console.log('Connected to RabbitMQ');
}

/**
 * Subscribe to a Queue (Listen for Messages)
 * @param {string} queueName - Name of the queue to listen to
 * @param {function} callback - Function to execute when message is received
 */
async function subscribeToQueue(queueName, callback) {
    // Ensure connection exists
    if (!channel) await connect();
    
    // Create queue if it doesn't exist (idempotent operation)
    await channel.assertQueue(queueName);
    
    // Start consuming messages from the queue
    channel.consume(queueName, (message) => {
        // Execute callback with message content (converted to string)
        callback(message.content.toString());
        
        // Acknowledge message receipt (so RabbitMQ can remove it from queue)
        channel.ack(message);
    });
}

/**
 * Publish a Message to a Queue
 * @param {string} queueName - Name of the queue to send to
 * @param {string} data - Message data to send (should be string/JSON)
 */
async function publishToQueue(queueName, data) {
    // Ensure connection exists
    if (!channel) await connect();
    
    // Create queue if it doesn't exist (idempotent operation)
    await channel.assertQueue(queueName);
    
    // Send message to queue (convert string to Buffer)
    channel.sendToQueue(queueName, Buffer.from(data));
}

// Export functions for use in other files
module.exports = {
    subscribeToQueue, // Listen for messages
    publishToQueue,   // Send messages
    connect,          // Establish connection
};
