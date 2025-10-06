# 🚗 Ride Sharing Microservices - Code Architecture Guide

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Service Architecture](#service-architecture)
3. [Data Flow Diagrams](#data-flow-diagrams)
4. [File Structure Explanation](#file-structure-explanation)
5. [Key Concepts](#key-concepts)

---

## 🎯 Project Overview

This is a **ride-sharing application** (like Uber) built using **microservices architecture**. It has 3 main actors:
- **Users** (Passengers who request rides)
- **Captains** (Drivers who accept rides)
- **Rides** (The actual ride bookings)

### Tech Stack:
- **Node.js + Express** - Web framework
- **MongoDB + Mongoose** - Database
- **RabbitMQ** - Message queue for inter-service communication
- **JWT** - Authentication tokens
- **Bcrypt** - Password hashing

---

## 🏗️ Service Architecture

```
┌─────────────────────────────────────────────────────┐
│                   CLIENT (Postman)                  │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP Requests
                       ▼
         ┌─────────────────────────────┐
         │    GATEWAY SERVICE (3000)   │  ← Single Entry Point
         │  Routes to other services    │
         └──┬─────────┬─────────┬──────┘
            │         │         │
    ┌───────▼──┐  ┌──▼────┐  ┌▼────────┐
    │  USER    │  │CAPTAIN│  │  RIDE   │
    │ SERVICE  │  │SERVICE│  │ SERVICE │
    │  (3001)  │  │(3002) │  │ (3003)  │
    └────┬─────┘  └───┬───┘  └───┬─────┘
         │            │          │
         │     ┌──────▼──────────▼───────┐
         └─────►    RABBITMQ BROKER      │  ← Message Queue
               │  (Inter-service msgs)    │
               └─────────────────────────┘
                         │
         ┌───────────────▼───────────────┐
         │  MONGODB (3 separate DBs)     │  ← Database
         │  - ride-user                  │
         │  - ride-captain               │
         │  - ride-service               │
         └───────────────────────────────┘
```

---

## 🔄 Data Flow Diagrams

### Flow 1: User Registration & Login
```
1. POST /user/register
   ↓
2. Hash password with bcrypt
   ↓
3. Save user to MongoDB
   ↓
4. Generate JWT token
   ↓
5. Return token + user data
```

### Flow 2: Creating a Ride Request
```
User (Authenticated)
   ↓
POST /ride/create-ride {pickup, destination}
   ↓
Ride Service validates token → Calls User Service
   ↓
Creates ride document (status: 'requested')
   ↓
Publishes 'new-ride' to RabbitMQ
   ↓
Captain Service receives message
   ↓
All waiting captains get notified (Long Polling)
```

### Flow 3: Captain Accepts Ride
```
Captain (Authenticated)
   ↓
PUT /ride/accept-ride?rideId=xyz
   ↓
Ride Service validates token → Calls Captain Service
   ↓
Updates ride (status: 'accepted')
   ↓
Publishes 'ride-accepted' to RabbitMQ
   ↓
User Service receives message
   ↓
Waiting user gets notified (Long Polling)
```

---

## 📁 File Structure Explanation

### Common Structure (Each Service):
```
service/
├── app.js              # Express app setup + middleware
├── server.js           # HTTP server creation
├── package.json        # Dependencies list
├── .env               # Environment variables
├── db/
│   └── db.js          # MongoDB connection
├── models/
│   └── *.model.js     # Database schemas (Mongoose)
├── controllers/
│   └── *.controller.js # Business logic (functions)
├── routes/
│   └── *.routes.js    # API endpoint definitions
├── middleware/
│   └── *.middleware.js # Authentication checks
└── service/
    └── rabbit.js      # RabbitMQ operations
```

### File Purposes:

| File | Purpose |
|------|---------|
| **app.js** | Sets up Express, connects to DB & RabbitMQ, loads middleware |
| **server.js** | Creates HTTP server and listens on a port |
| **db.js** | Handles MongoDB connection |
| **models/\*.model.js** | Defines data structure (schema) for MongoDB |
| **controllers/\*.controller.js** | Contains business logic (what happens when endpoint is called) |
| **routes/\*.routes.js** | Maps URLs to controller functions |
| **middleware/\*.middleware.js** | Checks authentication before allowing access |
| **service/rabbit.js** | Handles message publishing/subscribing with RabbitMQ |

---

## 🔑 Key Concepts

### 1. **Microservices Architecture**
- Each service is **independent** (can be deployed separately)
- Services communicate via **HTTP** (REST APIs) and **RabbitMQ** (async messages)
- Each service has its **own database** (data isolation)

### 2. **API Gateway Pattern**
- **Gateway Service** is the single entry point
- All client requests go through gateway
- Gateway **routes** requests to appropriate services
- Benefits: Security, load balancing, single point of control

### 3. **JWT Authentication**
```javascript
// How it works:
1. User logs in → Server creates JWT token
2. Token contains user ID (encrypted)
3. Client sends token with every request
4. Server verifies token → Identifies user
```

### 4. **RabbitMQ Message Queue**
```
Why use it?
- Decouple services (they don't directly call each other)
- Asynchronous communication (non-blocking)
- Reliability (messages stored until consumed)

Example:
Ride Service → RabbitMQ → Captain Service
(If Captain Service is down, message waits)
```

### 5. **Long Polling**
```javascript
// Traditional approach:
Client asks: "Any new rides?"
Server says: "No" or "Yes, here's data"
Client waits → Asks again (polling)

// Long Polling (used here):
Client asks: "Any new rides?"
Server holds connection open (up to 30s)
When ride arrives → Server responds immediately
More efficient than continuous polling
```

### 6. **Password Security**
```javascript
// Never store plain passwords!
User enters: "password123"
Bcrypt hashes: "$2b$10$xyz..." (one-way hash)
Stored in DB: "$2b$10$xyz..."

// Login check:
User enters: "password123"
Bcrypt hashes input → Compares with stored hash
Match → Login success
```

### 7. **Token Blacklisting**
```
Problem: JWT tokens can't be "deleted" (they're stateless)
Solution: When user logs out, add token to blacklist DB
On each request, check if token is blacklisted
Blacklist entry auto-deletes after token expiry
```

---

## 🌟 Code Reading Tips

### Start Here (Recommended Order):
1. `gateway/app.js` - See how requests are routed
2. `user/models/user.model.js` - Understand data structure
3. `user/routes/user.routes.js` - See available endpoints
4. `user/controllers/user.controller.js` - See business logic
5. `user/middleware/authMiddleWare.js` - See auth check
6. `user/service/rabbit.js` - See message queue operations

### Understanding Request Flow:
```
Client Request
    ↓
gateway/app.js (routes request)
    ↓
service/routes/*.routes.js (matches URL pattern)
    ↓
service/middleware/*.middleware.js (auth check)
    ↓
service/controllers/*.controller.js (business logic)
    ↓
service/models/*.model.js (database operation)
    ↓
Response to Client
```

---

## 📝 Important Code Patterns

### Pattern 1: Controller Function Structure
```javascript
module.exports.functionName = async (req, res) => {
    try {
        // 1. Extract data from req.body / req.params / req.query
        // 2. Validate data (check if exists, format, etc.)
        // 3. Database operations (find, create, update)
        // 4. Send response (res.send / res.json)
    } catch (error) {
        // 5. Handle errors
        res.status(500).json({ message: error.message });
    }
};
```

### Pattern 2: Authentication Middleware
```javascript
module.exports.authMiddleware = async (req, res, next) => {
    // 1. Extract token from request
    // 2. Verify token is valid
    // 3. Check if token is blacklisted
    // 4. Fetch user/captain from database
    // 5. Attach to req.user or req.captain
    // 6. Call next() to proceed
};
```

### Pattern 3: RabbitMQ Usage
```javascript
// Publishing (Sending messages):
publishToQueue('queue-name', JSON.stringify(data));

// Subscribing (Receiving messages):
subscribeToQueue('queue-name', (message) => {
    const data = JSON.parse(message);
    // Process data
});
```

---

## 🎓 Learning Outcomes

After reading this code, you'll understand:
- ✅ How microservices communicate
- ✅ REST API design patterns
- ✅ JWT authentication flow
- ✅ Message queues (pub-sub pattern)
- ✅ Long polling implementation
- ✅ MongoDB with Mongoose
- ✅ Express middleware concept
- ✅ MVC-like architecture

---

**Happy Learning! 🚀**
