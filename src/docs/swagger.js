const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "Backend Developer Intern Assignment API",
    version: "1.0.0",
    description: "REST API for authentication, events, and event bookings.",
  },
  servers: [
    {
      url: "http://localhost:5000/api/v1",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
  paths: {
    "/auth/register": {
      post: {
        summary: "Register a new user",
      },
    },
    "/auth/login": {
      post: {
        summary: "Login and receive a JWT",
      },
    },
    "/events": {
      get: {
        summary: "Get paginated events",
      },
      post: {
        summary: "Create a new event",
        security: [{ bearerAuth: [] }],
      },
    },
    "/events/{eventId}": {
      get: {
        summary: "Get event details",
      },
      patch: {
        summary: "Update an event",
        security: [{ bearerAuth: [] }],
      },
      delete: {
        summary: "Delete an event",
        security: [{ bearerAuth: [] }],
      },
    },
    "/bookings": {
      get: {
        summary: "Get bookings for current user or all bookings for admin",
        security: [{ bearerAuth: [] }],
      },
    },
    "/bookings/events/{eventId}": {
      post: {
        summary: "Book an event",
        security: [{ bearerAuth: [] }],
      },
    },
    "/bookings/{bookingId}/cancel": {
      patch: {
        summary: "Cancel a booking",
        security: [{ bearerAuth: [] }],
      },
    },
    "/docs": {
      get: {
        summary: "OpenAPI JSON document",
      },
    },
  },
};

module.exports = { swaggerDocument };
