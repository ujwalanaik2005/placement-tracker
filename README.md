# Placement Tracker

A MERN-based application for managing job and internship applications. Users can create an account, securely sign in, track application progress, manage deadlines, and view a dashboard of their applications.

## Features and functionality

- User signup and login using JWT authentication.
- Password hashing with bcrypt.
- User-specific application records and ownership protection.
- Create, view, edit, and delete applications.
- Track Wishlist, Applied, Test, Interview, Offer, and Rejected statuses.
- Record status changes in an application timeline.
- Search applications by company and filter by status.
- Dashboard summary with status counts and upcoming deadlines.
- Validate application details and job URLs.
- Import existing browser data after user confirmation.
- Retry-safe imports using legacy application IDs.

## Technologies used

**Frontend**
- React
- TypeScript
- Vite
- CSS

**Backend**
- Node.js
- Express
- TypeScript
- MongoDB
- Mongoose
- Zod
- JSON Web Token (JWT)
- bcrypt

**Testing**
- Vitest
- Supertest
- React Testing Library
- mongodb-memory-server

## Application architecture

The application follows a client-server architecture.

```text
placement-tracker/
|-- client/
|   |-- React components
|   |-- Application hooks
|   |-- API client
|   |-- Authentication UI
|
|-- server/
    |-- auth/
    |-- config/
    |-- controllers/
    |-- middleware/
    |-- models/
    |-- routes/
    |-- schemas/
    |-- tests/