# 🚗 Ride Sharing Microservices Platform

[![Node.js](https://img.shields.io/badge/Node.js-16+-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-blue.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-4.4+-success.svg)](https://www.mongodb.com/)
[![RabbitMQ](https://img.shields.io/badge/RabbitMQ-3.8+-orange.svg)](https://www.rabbitmq.com/)
[![License](https://img.shields.io/badge/License-ISC-yellow.svg)](LICENSE)

A production-ready ride-sharing application built with **microservices architecture**, similar to Uber/Lyft. This project demonstrates modern backend development practices including service-oriented architecture, message queuing, JWT authentication, and real-time notifications.

## 📋 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Running the Application](#-running-the-application)
- [API Documentation](#-api-documentation)
- [Project Structure](#-project-structure)
- [Testing](#-testing)
- [Contributing](#-contributing)
- [License](#-license)

## ✨ Features

### Core Functionality
- 👤 **User Management**: Registration, authentication, and profile management for passengers
- 🚕 **Captain Management**: Driver registration, authentication, and availability tracking
- 🗺️ **Ride Management**: Create ride requests, accept rides, and track ride status
- 🔐 **JWT Authentication**: Secure token-based authentication with token blacklisting
- 📨 **Real-time Notifications**: Long polling for instant ride updates
- 🔄 **Message Queue**: Asynchronous inter-service communication using RabbitMQ

### Technical Features
- ⚡ **Microservices Architecture**: Independent, scalable services
- 🌐 **API Gateway Pattern**: Single entry point for all client requests
- 💾 **Database per Service**: Data isolation and service independence
- 🔒 **Password Hashing**: Bcrypt for secure password storage
- 🚫 **Token Blacklisting**: Secure logout mechanism
- 📡 **Event-Driven Communication**: Pub-sub pattern with RabbitMQ

## 🏗️ Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────┐
│                 CLIENT (Web/Mobile)                 │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP/HTTPS
                       ▼
         ┌─────────────────────────────┐
         │   GATEWAY SERVICE (3000)    │  ← API Gateway
         │   Routes all requests       │
         └──┬─────────┬─────────┬──────┘
            │         │         │
    ┌───────▼──┐  ┌──▼────┐  ┌▼────────┐
    │  USER    │  │CAPTAIN│  │  RIDE   │
    │ SERVICE  │  │SERVICE│  │ SERVICE │
    │  :3001   │  │ :3002 │  │  :3003  │
    └────┬─────┘  └───┬───┘  └───┬─────┘
         │            │          │
         └────────────┼──────────┘
                      │
         ┌────────────▼─────────────┐
         │   RABBITMQ MESSAGE BUS   │
         │  (Async Communication)   │
         └────────────┬─────────────┘
                      │
         ┌────────────▼─────────────┐
         │   MONGODB CLUSTER        │
         │  - user-db               │
         │  - captain-db            │
         │  - ride-db               │
         └──────────────────────────┘
```

### Services Overview

| Service | Port | Description |
|---------|------|-------------|
| **Gateway** | 3000 | API Gateway - Routes requests to appropriate services |
| **User Service** | 3001 | Manages passenger registration, authentication, and profiles |
| **Captain Service** | 3002 | Manages driver registration, authentication, and availability |
| **Ride Service** | 3003 | Handles ride creation, acceptance, and status management |

## 🛠️ Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM (Object Data Modeling)
- **RabbitMQ** - Message broker for asynchronous communication

### Authentication & Security
- **JWT (jsonwebtoken)** - Token-based authentication
- **Bcrypt** - Password hashing
- **Cookie-parser** - Cookie handling

### Communication
- **Axios** - HTTP client for inter-service communication
- **amqplib** - RabbitMQ client for message queuing

### Development Tools
- **dotenv** - Environment variable management
- **Morgan** - HTTP request logger

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

### Required Software
- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **RabbitMQ** (v3.8 or higher) - [Download](https://www.rabbitmq.com/download.html)

### Installation Guides

#### Windows
```powershell
# Using Chocolatey
choco install nodejs mongodb rabbitmq

# Or download installers from official websites
```

#### macOS
```bash
# Using Homebrew
brew install node mongodb-community rabbitmq
```

#### Linux (Ubuntu/Debian)
```bash
# Node.js
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt-get install -y nodejs

# MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-4.4.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/4.4 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-4.4.list
sudo apt-get update
sudo apt-get install -y mongodb-org

# RabbitMQ
sudo apt-get install rabbitmq-server
```

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/ride-sharing-microservices.git
cd ride-sharing-microservices
```

### 2. Install Dependencies

Install dependencies for all services:

```bash
# User Service
cd user
npm install

# Captain Service
cd ../captain
npm install

# Ride Service
cd ../ride
npm install

# Gateway Service
cd ../gateway
npm install
```

### 3. Configure Environment Variables

Environment variables are already configured in `.env` files for each service:

- `user/.env`
- `captain/.env`
- `ride/.env`

**Default Configuration:**
```env
PORT=300X
MONGO_URL=mongodb://localhost:27017/ride-service-name
JWT_SECRET=secret123
RABBIT_URL=amqp://localhost:5672
```

⚠️ **Important**: Change `JWT_SECRET` in production environments!

## 🎯 Running the Application

### Start Required Services

#### 1. Start MongoDB
```bash
# Windows
mongod

# macOS/Linux
sudo systemctl start mongod
# or
brew services start mongodb-community
```

#### 2. Start RabbitMQ
```bash
# Windows (usually auto-starts)
rabbitmq-service start

# macOS
brew services start rabbitmq

# Linux
sudo systemctl start rabbitmq-server
```

### Start Microservices

Open **4 separate terminal windows** and run:

#### Terminal 1 - Gateway Service
```bash
cd gateway
node app.js
# Output: Gateway server listening on port 3000
```

#### Terminal 2 - User Service
```bash
cd user
node server.js
# Output: User service is running on port 3001
#         Connected to MongoDB
#         Connected to RabbitMQ
```

#### Terminal 3 - Captain Service
```bash
cd captain
node server.js
# Output: Captain service is running on port 3002
#         Connected to MongoDB
#         Connected to RabbitMQ
```

#### Terminal 4 - Ride Service
```bash
cd ride
node server.js
# Output: Ride service is running on port 3003
#         Connected to MongoDB
#         Connected to RabbitMQ
```

### Verify Services are Running

```bash
# Check Gateway
curl http://localhost:3000

# Check if all ports are listening
netstat -an | findstr "3000 3001 3002 3003"  # Windows
netstat -an | grep -E "3000|3001|3002|3003"  # macOS/Linux
```

## 📡 API Documentation

### Base URL
All requests go through the Gateway: `http://localhost:3000`

### Authentication
Protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### User Endpoints

#### Register User
```http
POST /user/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "newUser": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Login User
```http
POST /user/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get User Profile
```http
GET /user/profile
Authorization: Bearer <user-token>
```

#### Logout User
```http
GET /user/logout
Authorization: Bearer <user-token>
```

#### Wait for Ride Acceptance (Long Polling)
```http
GET /user/accepted-ride
Authorization: Bearer <user-token>
```

### Captain Endpoints

#### Register Captain
```http
POST /captain/register
Content-Type: application/json

{
  "name": "Jane Driver",
  "email": "jane@example.com",
  "password": "password123"
}
```

#### Login Captain
```http
POST /captain/login
Content-Type: application/json

{
  "email": "jane@example.com",
  "password": "password123"
}
```

#### Get Captain Profile
```http
GET /captain/profile
Authorization: Bearer <captain-token>
```

#### Toggle Availability
```http
PATCH /captain/toggle-availability
Authorization: Bearer <captain-token>
```

#### Wait for New Rides (Long Polling)
```http
GET /captain/new-ride
Authorization: Bearer <captain-token>
```

#### Logout Captain
```http
GET /captain/logout
Authorization: Bearer <captain-token>
```

### Ride Endpoints

#### Create Ride Request
```http
POST /ride/create-ride
Authorization: Bearer <user-token>
Content-Type: application/json

{
  "pickup": "123 Main Street, Downtown",
  "destination": "456 Oak Avenue, Uptown"
}
```

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "user": "507f191e810c19729de860ea",
  "pickup": "123 Main Street, Downtown",
  "destination": "456 Oak Avenue, Uptown",
  "status": "requested",
  "createdAt": "2025-10-06T10:30:00.000Z"
}
```

#### Accept Ride
```http
PUT /ride/accept-ride?rideId=507f1f77bcf86cd799439011
Authorization: Bearer <captain-token>
```

### Error Responses

```json
{
  "message": "Error description"
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `204` - No Content (long polling timeout)
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Internal Server Error

## 📁 Project Structure

```
ride-sharing-microservices/
├── gateway/                    # API Gateway Service
│   ├── app.js                 # Express app & routing
│   └── package.json
│
├── user/                      # User Service
│   ├── app.js                # Express app setup
│   ├── server.js             # HTTP server
│   ├── controllers/
│   │   └── user.controller.js    # Business logic
│   ├── models/
│   │   ├── user.model.js         # User schema
│   │   └── blacklisttoken.model.js
│   ├── routes/
│   │   └── user.routes.js        # API endpoints
│   ├── middleware/
│   │   └── authMiddleware.js     # Authentication
│   ├── service/
│   │   └── rabbit.js             # RabbitMQ operations
│   ├── db/
│   │   └── db.js                 # MongoDB connection
│   └── package.json
│
├── captain/                   # Captain Service
│   ├── app.js
│   ├── server.js
│   ├── controllers/
│   │   └── captain.controller.js
│   ├── models/
│   │   ├── captain.model.js
│   │   └── blacklisttoken.model.js
│   ├── routes/
│   │   └── captain.routes.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── service/
│   │   └── rabbit.js
│   ├── db/
│   │   └── db.js
│   └── package.json
│
├── ride/                      # Ride Service
│   ├── app.js
│   ├── server.js
│   ├── controller/
│   │   └── ride.controller.js
│   ├── models/
│   │   └── ride.model.js
│   ├── routes/
│   │   └── ride.routes.js
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── service/
│   │   └── rabbit.js
│   ├── db/
│   │   └── db.js
│   └── package.json
│
├── Postman_Collection.json    # API testing collection
├── ARCHITECTURE.md            # Detailed architecture guide
├── README.md                  # This file
└── .gitignore
```

## 🧪 Testing

### Manual Testing with Postman

1. **Import Collection**: Import `Postman_Collection.json` into Postman

2. **Test Flow**:
   ```
   1. Register User → Save token
   2. Register Captain → Save token
   3. Toggle Captain availability (online)
   4. Captain: Wait for new ride (long polling)
   5. User: Create ride request
   6. Captain receives notification
   7. User: Wait for ride acceptance (long polling)
   8. Captain: Accept ride
   9. User receives acceptance notification
   ```

### Test Scenarios

#### Scenario 1: Complete Ride Flow
```bash
# 1. Register and login user
POST /user/register

# 2. Register and login captain
POST /captain/register

# 3. Captain goes online
PATCH /captain/toggle-availability

# 4. User creates ride
POST /ride/create-ride

# 5. Captain accepts ride
PUT /ride/accept-ride?rideId=<id>
```

#### Scenario 2: Authentication Testing
```bash
# Test protected routes without token
GET /user/profile
# Expected: 401 Unauthorized

# Test with invalid token
GET /user/profile
Authorization: Bearer invalid-token
# Expected: 500 Error

# Test after logout
GET /user/logout
GET /user/profile
# Expected: 401 Unauthorized (token blacklisted)
```

## 🔧 Troubleshooting

### Common Issues

#### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: Make sure MongoDB is running
```bash
mongod  # or sudo systemctl start mongod
```

#### RabbitMQ Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5672
```
**Solution**: Start RabbitMQ service
```bash
rabbitmq-service start  # Windows
brew services start rabbitmq  # macOS
sudo systemctl start rabbitmq-server  # Linux
```

#### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```
**Solution**: Kill the process using the port
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:3000 | xargs kill -9
```

#### JWT Token Expired
```
Error: jwt expired
```
**Solution**: Login again to get a new token (tokens expire after 1 hour)

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/AmazingFeature`
3. **Commit your changes**: `git commit -m 'Add some AmazingFeature'`
4. **Push to the branch**: `git push origin feature/AmazingFeature`
5. **Open a Pull Request**

### Development Guidelines
- Follow existing code style and patterns
- Add comments for complex logic
- Update documentation for API changes
- Test thoroughly before submitting PR

## 📝 License

This project is licensed under the ISC License.

## 👨‍💻 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

## 🙏 Acknowledgments

- Express.js team for the excellent web framework
- MongoDB for the robust database
- RabbitMQ for reliable message queuing
- The Node.js community

## 📚 Further Reading

- [Microservices Architecture](https://microservices.io/)
- [JWT Authentication](https://jwt.io/introduction)
- [RabbitMQ Tutorials](https://www.rabbitmq.com/getstarted.html)
- [MongoDB Best Practices](https://docs.mongodb.com/manual/administration/production-notes/)

---

**⭐ If you found this project helpful, please give it a star!**

**🐛 Found a bug? [Open an issue](https://github.com/yourusername/ride-sharing-microservices/issues)**
