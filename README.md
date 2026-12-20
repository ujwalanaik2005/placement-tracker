# Placement Tracker

A MERN-stack web application that helps students organize job and internship applications in one place. Users can securely sign up, track application progress, manage deadlines, and view their placement journey through a dashboard.

## 1. Project Name and Description

**Placement Tracker** is a web-based application designed to simplify job and internship application management. It provides a centralized dashboard to record applications, monitor their status, and manage important deadlines.

## 2. Features and Functionality

- User signup and login using JWT authentication.
- Password hashing using bcrypt.
- User-specific application records with ownership protection.
- Add, view, edit, and delete applications.
- Track Wishlist, Applied, Test, Interview, Offer, and Rejected statuses.
- Maintain a timeline of application status changes.
- Search applications by company and filter by status.
- Dashboard summary with status counts and upcoming deadlines.
- Validate application details and job URLs.
- Import existing browser data after user confirmation.
- Retry-safe imports using legacy application IDs.

## 3. Technologies Used

**Frontend**
- React
- TypeScript
- Vite
- CSS

**Backend**
- Node.js
- Express.js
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

## 4. Application Architecture

The application follows a client-server architecture.

```text
placement-tracker/
├── client/
│   ├── React components
│   ├── Application hooks
│   ├── API client
│   └── Authentication UI
└── server/
    ├── auth/
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── schemas/
    └── tests/
```

The React frontend communicates with the Express backend through REST API endpoints. MongoDB stores user accounts and application records. JWT authentication protects application operations and ensures records are scoped to the authenticated user.

## 5. Setup and Installation

### Prerequisites
- Node.js 20 or newer
- npm
- MongoDB Community Server or MongoDB Atlas account

### Clone the repository

```bash
git clone https://github.com/ujwalanaik2005/placement-tracker.git
cd placement-tracker
```

### Install dependencies

```bash
npm install --prefix client
npm install --prefix server
```

### Configure environment variables

Copy `server/.env.example` to `server/.env`.

Configure the following variables:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret_at_least_32_characters
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

Never commit `.env` files or share database credentials and JWT secrets.

## 6. How to Run the Application

### Start the backend

```bash
npm run dev --prefix server
```

The backend normally runs at:

`http://localhost:5000`

### Start the frontend

Open another terminal and run:

```bash
npm run dev --prefix client
```

Open:

`http://localhost:5173`

## 7. Screenshots / Demo

Screenshots and a hosted demo link have not yet been added. The application can currently be run locally by following the setup instructions above.

## 8. AI Development Experience – How I Used Code0

Code0 was used as an AI-assisted development tool during the project.

It supported the development process through planning, code exploration, implementation guidance, and review of project changes.

AI-generated suggestions were treated as recommendations and checked against the project requirements and application behavior.

## 9. Specific Tasks Where I Used Code0

- Explored the existing project structure and frontend/backend organization.
- Planned the authentication and user ownership implementation.
- Reviewed the integration of JWT-based authentication.
- Reviewed backend API and frontend session integration.
- Used project tests and production builds to verify changes.

## Testing

Run backend tests:

```bash
npm run test --prefix server
```

Run frontend tests:

```bash
npm run test --prefix client
```

Build the backend:

```bash
npm run build --prefix server
```

Build the frontend:

```bash
npm run build --prefix client
```

Dependency audits:

```bash
npm audit --prefix server
npm audit --prefix client
```

The backend tests use `mongodb-memory-server` and do not require production database credentials.

## Known Limitations

- A public production deployment has not yet been completed.
- Screenshots and a hosted demo link are not yet available.
- Users need a working MongoDB connection to run the application locally.
- The application has been tested locally; production hosting and deployment configuration still need verification.

## Security Notes

- Passwords are hashed using bcrypt.
- Protected API routes require JWT authentication.
- Application records are scoped to the authenticated user.
- MongoDB credentials and JWT secrets must remain in environment variables.
- Do not expose the local `.env` file or commit it to GitHub.