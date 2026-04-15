# Backend Developer

A full-stack assignment project built with Node.js, Express, MongoDB, and Vanilla JavaScript.  
It includes JWT authentication, role-based access control, event and booking management, a clean backend architecture, and a multi-page frontend demo for testing the API in the browser.

## Overview

This project was refactored to match a typical Backend Developer Intern assignment where the core goal is to build a scalable REST API with:

- secure authentication
- role-based route protection
- proper MongoDB schema design
- event and booking CRUD flows
- clean modular structure
- validation, sanitization, and centralized error handling
- multi-page frontend support for demo purposes

The backend is organized into controllers, services, routes, models, middlewares, validators, config, and utilities so it can scale more easily as features grow.

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT (`jsonwebtoken`)
- `bcryptjs`
- Vanilla JavaScript frontend
- Nodemon for development

## Features

### Authentication

- User registration
- User login
- Password hashing with `bcryptjs`
- JWT generation with expiration
- Token support through:
  - `Authorization: Bearer <token>`
  - `httpOnly` auth cookie
- Protected route middleware
- Expired token handling

### Role-Based Access Control

- `user` and `admin` roles
- Admin can access all protected resources
- Regular users can only manage resources they own
- Ownership checks for:
  - event update/delete
  - booking listing/cancel

### Event Booking System

- Create event
- Get all events with pagination
- Get single event
- Update event
- Delete event
- Book an event
- Cancel booking
- Seat availability validation
- Prevent duplicate booking for the same event by the same user

### Security and Scalability

- Request sanitization to block suspicious Mongo-style keys
- Basic in-memory rate limiting
- Centralized async error handling
- Mongoose schema validation
- Modular service layer for business logic
- Versioned API routing with `/api/v1`

### Frontend Demo

- Dedicated login page
- Separate registration page
- Protected dashboard page
- Role-aware user vs admin experience
- Event creation, update, and delete flows
- Event booking and booking cancellation flows
- Success and error messages from API responses
- Simple dashboard navigation between overview, events, and bookings

## Folder Structure

```text
backend/
  public/
    login.html           Login page
    register.html        Registration page
    dashboard.html       Protected dashboard page
    styles.css           Shared frontend styling
    app.js               Frontend routing and API integration
  src/
    config/
      db.js              MongoDB connection
      env.js             Environment variable loader
    constants/
      roles.js           Shared role constants
    controllers/
      auth.controller.js
      event.controller.js
      booking.controller.js
      docs.controller.js
    docs/
      swagger.js         OpenAPI-style JSON documentation
    middlewares/
      auth.middleware.js
      role.middleware.js
      validation.middleware.js
      sanitize.middleware.js
      rateLimiter.middleware.js
      error.middleware.js
    models/
      user.model.js
      event.model.js
      booking.model.js
    routes/
      index.js
      v1/
        auth.routes.js
        event.routes.js
        booking.routes.js
        docs.routes.js
    services/
      auth.service.js
      event.service.js
      booking.service.js
    utils/
      apiError.js
      asyncHandler.js
      jwt.js
      pagination.js
      sanitize.js
    validators/
      auth.validator.js
      event.validator.js
      booking.validator.js
    app.js               Express app configuration
    server.js            App bootstrap
  .env.example
  package.json
  README.md
```

## Architecture Explanation

### Controllers

Controllers only deal with HTTP request and response handling.  
They receive the request, call the relevant service, and return a structured JSON response.

### Services

Services contain business logic.  
This includes:

- hashing and comparing passwords
- generating JWTs
- ownership and role checks
- event booking logic
- seat availability checks

This separation keeps the code easier to test and maintain.

### Models

Mongoose models define the database schema and relationships:

- `User` stores account information and role
- `Event` stores event details and `createdBy`
- `Booking` links a `user` to an `event`

### Middlewares

Middlewares handle reusable request lifecycle logic:

- authentication
- authorization
- validation
- sanitization
- rate limiting
- error handling

### Routes

Routes are versioned under `/api/v1` and grouped by feature:

- auth routes
- event routes
- booking routes
- docs route

The frontend is also served by Express with simple page routes:

- `/` for login
- `/register` for account creation
- `/dashboard` for the protected dashboard UI

## Database Design

### User Model

Fields:

- `name`
- `email`
- `password`
- `role`
- `createdAt`
- `updatedAt`

Rules:

- email must be unique
- password is hidden by default with `select: false`
- role is limited to `user` or `admin`

### Event Model

Fields:

- `title`
- `description`
- `location`
- `date`
- `capacity`
- `createdBy`
- `createdAt`
- `updatedAt`

Rules:

- `createdBy` references `User`
- required fields use schema validation

### Booking Model

Fields:

- `user`
- `event`
- `seats`
- `status`
- `createdAt`
- `updatedAt`

Rules:

- `user` references `User`
- `event` references `Event`
- one user can only book the same event once
- booking status is tracked as `confirmed` or `cancelled`

## Authentication Flow

### Register

1. Client sends name, email, password, and optional role.
2. Backend validates the input.
3. Password is hashed with `bcryptjs`.
4. User is stored in MongoDB.
5. A JWT is generated and returned.
6. The token is also stored in an `httpOnly` cookie.

### Login

1. Client sends email and password.
2. Backend validates the input.
3. Password is compared using `bcryptjs.compare`.
4. If valid, a JWT is generated.
5. The client receives the authenticated user object and token.

### Protected Routes

1. Client sends JWT through bearer token or auth cookie.
2. Auth middleware verifies the token.
3. If valid, the user is loaded and attached to `req.user`.
4. Protected controller/service logic continues.
5. If expired or invalid, the request returns `401 Unauthorized`.

## Role-Based Access Logic

The system uses two roles:

- `user`
- `admin`

### Admin Permissions

Admins can access all protected resources.  
The role middleware allows admins to bypass normal ownership restrictions.

### User Permissions

Regular users can:

- create events
- update only their own events
- delete only their own events
- view only their own bookings
- cancel only their own bookings
- book events for themselves

## API Base URL

All endpoints are prefixed with:

`/api/v1`

Default local server:

`http://localhost:5001`

Health check endpoint:

`GET /health`

Frontend routes:

- `GET /`
- `GET /register`
- `GET /dashboard`

## API Endpoints

### Auth

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`

### Events

- `GET /api/v1/events`
- `GET /api/v1/events/:eventId`
- `POST /api/v1/events`
- `PATCH /api/v1/events/:eventId`
- `DELETE /api/v1/events/:eventId`

### Bookings

- `GET /api/v1/bookings`
- `POST /api/v1/bookings/events/:eventId`
- `PATCH /api/v1/bookings/:bookingId/cancel`

### Documentation

- `GET /api/v1/docs`

## Request and Response Notes

### Register Request Example

```json
{
  "name": "Kunal",
  "email": "kunal@example.com",
  "password": "secret123",
  "role": "user"
}
```

### Login Request Example

```json
{
  "email": "kunal@example.com",
  "password": "secret123"
}
```

### Create Event Request Example

```json
{
  "title": "Backend Meetup",
  "description": "A session on Node.js backend architecture",
  "location": "Bangalore",
  "date": "2026-05-01T10:00:00.000Z",
  "capacity": 100
}
```

### Book Event Request Example

```json
{
  "seats": 2
}
```

## Pagination

List endpoints support pagination through query params:

- `page`
- `limit`

Example:

`GET /api/v1/events?page=1&limit=10`

Response includes:

- `items`
- `meta.page`
- `meta.limit`
- `meta.total`
- `meta.totalPages`

## Validation and Error Handling

The project uses custom validator functions and global error handling.

### Validation Covers

- email format
- password length
- required fields
- date validity
- numeric capacity and seat values
- allowed role values

### Error Handling Covers

- invalid routes
- invalid MongoDB object IDs
- duplicate unique fields
- validation errors
- auth failures
- permission failures

The API uses appropriate HTTP status codes like:

- `200 OK`
- `201 Created`
- `400 Bad Request`
- `401 Unauthorized`
- `403 Forbidden`
- `404 Not Found`
- `409 Conflict`
- `429 Too Many Requests`
- `500 Internal Server Error`

## Security Notes

- Passwords are hashed before storage
- JWTs expire automatically
- Suspicious request keys like `$` or dotted fields are stripped
- Rate limiting protects against abusive repeated requests
- Protected routes require authentication
- Ownership checks prevent users from modifying other users' resources

## Frontend Demo Usage

The project includes a multi-page browser-based UI served by the same Express app.

### Frontend Features

- login-first flow
- separate register page
- JWT session storage in browser
- protected dashboard page
- overview, events, and bookings sections
- event create, edit, and delete
- event booking for users
- booking cancellation
- role-aware copy and dashboard behavior for `user` and `admin`
- API success and error feedback

### Frontend Pages

- `/` opens the login page
- `/register` opens the create-account page
- `/dashboard` opens the protected dashboard

### Dashboard Role Experience

#### User View

- can create events
- can edit or delete only events they own
- can book available events
- can view and cancel their own bookings

#### Admin View

- can access all protected resources
- can view all bookings
- can manage all events
- sees dashboard messaging oriented around platform-wide oversight

### Open the App

After starting the server, open:

`http://localhost:5001`

Recommended flow:

1. Open the login page.
2. If you do not have an account yet, go to the register page.
3. After login or registration, continue to the dashboard.
4. Use the dashboard navigation to move between overview, events, and bookings.

## Environment Variables

Copy `.env.example` to `.env`.

Available variables:

```env
PORT=5001
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/backend_assignment
JWT_SECRET=super-secret-key
JWT_EXPIRES_IN=1d
COOKIE_NAME=token
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

## Installation and Running

### 1. Install Dependencies

```bash
npm install
```

### 2. Create Environment File

```bash
cp .env.example .env
```

### 3. Start MongoDB

Make sure MongoDB is running locally or update `MONGO_URI` to point to your MongoDB instance.

### 4. Start Development Server

```bash
npm run dev
```

### 5. Start Production Server

```bash
npm start
```

## Verification

Basic syntax verification can be run with:

```bash
npm run check
```

## Assignment Checklist Mapping

This project now covers the requested assignment areas:

- Authentication system
- Role-based access control
- Proper Mongoose models and relationships
- CRUD for event booking system
- Clean architecture structure
- Validation and global error handling
- RESTful versioned API design
- Security improvements and rate limiting
- Documentation endpoint
- Basic frontend for demo and protected usage

## Notes

- Port `5001` is used by default because `5000` may conflict with macOS AirPlay services on some machines.
- The docs endpoint currently serves an OpenAPI-style JSON object at `/api/v1/docs`.
- The rate limiter is in-memory, which is fine for assignment/demo usage but should be moved to Redis or a shared store for production scaling.
