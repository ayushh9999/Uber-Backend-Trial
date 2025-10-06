# API Reference

Complete API documentation for the Ride Sharing Microservices Platform.

## Base URL

```
http://localhost:3000
```

All requests must go through the Gateway service.

## Authentication

Most endpoints require JWT authentication. Include the token in the request header:

```
Authorization: Bearer <your-jwt-token>
```

Tokens are obtained after successful registration or login and expire after **1 hour**.

---

## User Service

### POST /user/register

Register a new user (passenger).

**Request:**
```http
POST /user/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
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

**Errors:**
- `400 Bad Request` - User already exists
- `500 Internal Server Error` - Server error

---

### POST /user/login

Authenticate an existing user.

**Request:**
```http
POST /user/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Errors:**
- `400 Bad Request` - Invalid email or password
- `500 Internal Server Error` - Server error

---

### GET /user/profile

Get authenticated user's profile.

**Authentication:** Required

**Request:**
```http
GET /user/profile
Authorization: Bearer <user-token>
```

**Response:** `200 OK`
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "John Doe",
  "email": "john@example.com"
}
```

**Errors:**
- `401 Unauthorized` - Invalid or missing token
- `500 Internal Server Error` - Server error

---

### GET /user/logout

Logout user by blacklisting their token.

**Authentication:** Required

**Request:**
```http
GET /user/logout
Authorization: Bearer <user-token>
```

**Response:** `200 OK`
```json
{
  "message": "User logged out successfully"
}
```

---

### GET /user/accepted-ride

Wait for ride acceptance notification (Long Polling).

**Authentication:** Required

**Request:**
```http
GET /user/accepted-ride
Authorization: Bearer <user-token>
```

**Response:** `200 OK` (when ride is accepted)
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "user": "507f191e810c19729de860ea",
  "captain": "507f191e810c19729de860eb",
  "pickup": "123 Main Street",
  "destination": "456 Oak Avenue",
  "status": "accepted",
  "createdAt": "2025-10-06T10:30:00.000Z",
  "updatedAt": "2025-10-06T10:31:00.000Z"
}
```

**Response:** `204 No Content` (timeout after 30 seconds)

**Notes:**
- This endpoint holds the connection open for up to 30 seconds
- Returns immediately when a captain accepts the user's ride
- Returns 204 if no ride is accepted within the timeout period

---

## Captain Service

### POST /captain/register

Register a new captain (driver).

**Request:**
```http
POST /captain/register
Content-Type: application/json

{
  "name": "Jane Driver",
  "email": "jane@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "newcaptain": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Jane Driver",
    "email": "jane@example.com",
    "isAvailable": false
  }
}
```

**Errors:**
- `400 Bad Request` - Captain already exists
- `500 Internal Server Error` - Server error

---

### POST /captain/login

Authenticate an existing captain.

**Request:**
```http
POST /captain/login
Content-Type: application/json

{
  "email": "jane@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "captain": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Jane Driver",
    "email": "jane@example.com",
    "isAvailable": false
  }
}
```

**Errors:**
- `400 Bad Request` - Invalid email or password
- `500 Internal Server Error` - Server error

---

### GET /captain/profile

Get authenticated captain's profile.

**Authentication:** Required

**Request:**
```http
GET /captain/profile
Authorization: Bearer <captain-token>
```

**Response:** `200 OK`
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "name": "Jane Driver",
  "email": "jane@example.com",
  "isAvailable": true
}
```

**Errors:**
- `401 Unauthorized` - Invalid or missing token
- `500 Internal Server Error` - Server error

---

### PATCH /captain/toggle-availability

Toggle captain's availability status (online/offline).

**Authentication:** Required

**Request:**
```http
PATCH /captain/toggle-availability
Authorization: Bearer <captain-token>
```

**Response:** `200 OK`
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "name": "Jane Driver",
  "email": "jane@example.com",
  "isAvailable": true
}
```

**Notes:**
- `isAvailable: true` means captain is online and ready to accept rides
- `isAvailable: false` means captain is offline

---

### GET /captain/logout

Logout captain by blacklisting their token.

**Authentication:** Required

**Request:**
```http
GET /captain/logout
Authorization: Bearer <captain-token>
```

**Response:** `200 OK`
```json
{
  "message": "captain logged out successfully"
}
```

---

### GET /captain/new-ride

Wait for new ride requests (Long Polling).

**Authentication:** Required

**Request:**
```http
GET /captain/new-ride
Authorization: Bearer <captain-token>
```

**Response:** `200 OK` (when new ride is created)
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "user": "507f191e810c19729de860ea",
  "pickup": "123 Main Street",
  "destination": "456 Oak Avenue",
  "status": "requested",
  "createdAt": "2025-10-06T10:30:00.000Z",
  "updatedAt": "2025-10-06T10:30:00.000Z"
}
```

**Response:** `204 No Content` (timeout after 30 seconds)

**Notes:**
- This endpoint holds the connection open for up to 30 seconds
- Returns immediately when a user creates a new ride
- ALL waiting captains receive the same notification
- Returns 204 if no ride is requested within the timeout period

---

## Ride Service

### POST /ride/create-ride

Create a new ride request (user endpoint).

**Authentication:** Required (User token)

**Request:**
```http
POST /ride/create-ride
Authorization: Bearer <user-token>
Content-Type: application/json

{
  "pickup": "123 Main Street, Downtown",
  "destination": "456 Oak Avenue, Uptown"
}
```

**Response:** `200 OK`
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "user": "507f191e810c19729de860ea",
  "pickup": "123 Main Street, Downtown",
  "destination": "456 Oak Avenue, Uptown",
  "status": "requested",
  "createdAt": "2025-10-06T10:30:00.000Z",
  "updatedAt": "2025-10-06T10:30:00.000Z"
}
```

**Errors:**
- `401 Unauthorized` - Invalid or missing user token
- `500 Internal Server Error` - Server error

**Side Effects:**
- Publishes 'new-ride' event to RabbitMQ
- All online captains get notified

---

### PUT /ride/accept-ride

Accept a ride request (captain endpoint).

**Authentication:** Required (Captain token)

**Request:**
```http
PUT /ride/accept-ride?rideId=507f1f77bcf86cd799439011
Authorization: Bearer <captain-token>
```

**Query Parameters:**
- `rideId` (required) - The ID of the ride to accept

**Response:** `200 OK`
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "user": "507f191e810c19729de860ea",
  "pickup": "123 Main Street, Downtown",
  "destination": "456 Oak Avenue, Uptown",
  "status": "accepted",
  "createdAt": "2025-10-06T10:30:00.000Z",
  "updatedAt": "2025-10-06T10:31:00.000Z"
}
```

**Errors:**
- `401 Unauthorized` - Invalid or missing captain token
- `404 Not Found` - Ride not found
- `500 Internal Server Error` - Server error

**Side Effects:**
- Updates ride status to 'accepted'
- Publishes 'ride-accepted' event to RabbitMQ
- User who requested the ride gets notified

---

## Error Responses

All error responses follow this format:

```json
{
  "message": "Error description"
}
```

### HTTP Status Codes

| Code | Meaning | When Used |
|------|---------|-----------|
| 200 | OK | Successful request |
| 201 | Created | Resource created successfully |
| 204 | No Content | Successful but no data to return (long polling timeout) |
| 400 | Bad Request | Invalid input or resource already exists |
| 401 | Unauthorized | Authentication required or token invalid |
| 404 | Not Found | Resource not found |
| 500 | Internal Server Error | Server-side error |

---

## Rate Limiting

Currently, there is **no rate limiting** implemented. In production:
- Consider implementing rate limiting per IP/user
- Suggested: 100 requests per 15 minutes per user

---

## Postman Collection

Import the `Postman_Collection.json` file included in the repository for ready-to-use API requests.

### Collection Structure:
```
Ride Sharing Microservices
├── User Service
│   ├── Register User
│   ├── Login User
│   ├── Get User Profile
│   ├── Logout User
│   └── Wait for Accepted Ride
├── Captain Service
│   ├── Register Captain
│   ├── Login Captain
│   ├── Get Captain Profile
│   ├── Toggle Availability
│   ├── Wait for New Ride
│   └── Logout Captain
└── Ride Service
    ├── Create Ride
    └── Accept Ride
```

---

## Testing Tips

### 1. Complete Flow Testing

```bash
# Step 1: Register User
POST /user/register

# Step 2: Register Captain
POST /captain/register

# Step 3: Captain goes online
PATCH /captain/toggle-availability

# Step 4: Captain waits for rides (long polling)
GET /captain/new-ride
# Keep this request running

# Step 5: User creates ride (in another tab)
POST /ride/create-ride
# Captain from Step 4 immediately receives notification

# Step 6: User waits for acceptance (long polling)
GET /user/accepted-ride
# Keep this request running

# Step 7: Captain accepts ride
PUT /ride/accept-ride?rideId=<id>
# User from Step 6 immediately receives notification
```

### 2. Token Management

- Save tokens from login/register responses
- Use environment variables in Postman for tokens
- Refresh tokens when they expire (after 1 hour)

### 3. Long Polling

- Long polling requests may take up to 30 seconds
- Keep the request pending while testing the flow
- Use multiple Postman tabs for concurrent long polling

---

## Future Enhancements

Planned API additions:
- `PATCH /ride/:id/start` - Start ride
- `PATCH /ride/:id/complete` - Complete ride
- `GET /ride/history` - Get ride history
- `GET /captain/earnings` - Get captain earnings
- `POST /ride/:id/rate` - Rate ride
- WebSocket support for real-time updates

---

For more details, see the [Architecture Documentation](./ARCHITECTURE.md).
