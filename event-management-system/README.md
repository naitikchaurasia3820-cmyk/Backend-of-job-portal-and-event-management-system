# Event Management System — Backend

A backend REST API for an event management platform built with **Node.js**, **Express**, **MongoDB (Mongoose)**, and **JWT authentication**.

## Features

1. **Users can create and manage events** — title, description, date, time, location, capacity.
2. **Other users can register for an event**, with server-side validation that blocks registration once an event is at full capacity.
3. **View all events**, filter by date/location, and **cancel registrations**.
4. **User authentication** (JWT-based signup/login) and **admin roles** to manage event approvals.

---

## Tech Stack

- Node.js + Express.js
- MongoDB with Mongoose ODM
- JSON Web Tokens (jsonwebtoken) for authentication
- bcryptjs for password hashing
- dotenv, cors

---

## Project Structure

```
event-management-system/
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   ├── eventController.js
│   └── registrationController.js
├── models/
│   ├── User.js
│   ├── Event.js
│   └── Registration.js
├── middleware/
│   ├── auth.js           # protect (JWT) + adminOnly middleware
│   └── errorHandler.js
├── routes/
│   ├── authRoutes.js
│   ├── eventRoutes.js
│   └── registrationRoutes.js
├── utils/
│   └── generateToken.js
├── server.js
├── package.json
└── .env.example
```

---

## Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   ```
   PORT=5001
   MONGO_URI=mongodb://127.0.0.1:27017/event_management_db
   JWT_SECRET=replace_this_with_a_long_random_secret_key
   JWT_EXPIRES_IN=7d
   ```

3. **Run the server**
   ```bash
   npm run dev
   # or
   npm start
   ```
   The API runs at `http://localhost:5001`.

---

## Authentication & Roles

- Every user registers with `name`, `email`, `password`, and an optional `role` (`user` by default, or `admin`).
- Passwords are hashed with bcrypt before being stored.
- On login/register, a JWT is returned. Send it on protected routes as:
  ```
  Authorization: Bearer <token>
  ```
- **Admin approval workflow**: events created by regular users are saved with `approvalStatus: "pending"` and only appear in the public listing once an admin approves them. Events created directly by an admin are auto-approved.

---

## API Endpoints

### Auth

| Method | Endpoint             | Access  | Description                     |
|--------|----------------------|---------|----------------------------------|
| POST   | `/api/auth/register`  | Public  | Register a new user (or admin)  |
| POST   | `/api/auth/login`     | Public  | Login and receive a JWT         |
| GET    | `/api/auth/me`        | Private | Get the logged-in user's profile|

### Events

| Method | Endpoint                        | Access        | Description                                       |
|--------|----------------------------------|---------------|-----------------------------------------------------|
| POST   | `/api/events`                    | Private        | Create a new event                                  |
| GET    | `/api/events`                    | Public         | List all approved events (`?date=&location=&page=&limit=`) |
| GET    | `/api/events/:id`                | Public         | Get a single event (with live available-seat count) |
| PUT    | `/api/events/:id`                | Private        | Update an event (organizer or admin only)           |
| DELETE | `/api/events/:id`                | Private        | Cancel an event (organizer or admin only)           |
| GET    | `/api/events/my-events`          | Private        | List events created by the logged-in user           |
| GET    | `/api/events/admin/pending`      | Private/Admin  | List events awaiting admin approval                 |
| PUT    | `/api/events/admin/:id/approval` | Private/Admin  | Approve or reject a pending event                   |

**Sample: create an event (`POST /api/events`)**
```json
{
  "title": "Tech Meetup 2026",
  "description": "A community meetup for backend developers.",
  "date": "2026-08-15",
  "time": "18:00",
  "location": "Meerut, Uttar Pradesh",
  "capacity": 50
}
```

### Registrations

| Method | Endpoint                              | Access  | Description                                    |
|--------|-----------------------------------------|---------|-------------------------------------------------|
| POST   | `/api/registrations/:eventId`           | Private | Register for an event (validates capacity)      |
| DELETE | `/api/registrations/:eventId`           | Private | Cancel your registration for an event           |
| GET    | `/api/registrations/my-registrations`   | Private | View your own registrations                     |
| GET    | `/api/registrations/event/:eventId`     | Private | View all registrations for an event (organizer/admin) |

---

## Example Flow (for demo/testing)

1. `POST /api/auth/register` → create a regular user → copy the returned `token`.
2. `POST /api/auth/register` with `"role": "admin"` → create an admin account → copy its `token`.
3. As the regular user, `POST /api/events` → event is created with `approvalStatus: "pending"`.
4. As the admin, `GET /api/events/admin/pending` → see the pending event.
5. As the admin, `PUT /api/events/admin/:id/approval` with `{ "approvalStatus": "approved" }`.
6. Now `GET /api/events` (public) shows the event.
7. As another user, `POST /api/registrations/:eventId` → registers; repeat until `capacity` is reached to see the "full capacity" validation error.
8. `DELETE /api/registrations/:eventId` → cancels the registration, freeing up a seat.

A ready-to-import Postman collection is included: `Event-Management.postman_collection.json`.

---

## Notes for Submission

- Capacity validation is enforced at registration time by counting active (`status: "registered"`) registrations against the event's `capacity` field — this prevents overbooking even under concurrent requests within Mongo's document-level consistency.
- A compound unique index on `(event, user)` in the `Registration` model prevents duplicate active registrations; cancelling and re-registering flips the same document's status rather than creating duplicates.
- Role-based access control is implemented via the `protect` (JWT verification) and `adminOnly` middleware in `middleware/auth.js`, and is reused across the event-approval and registration-management routes.
- Filtering by date/location is available on `GET /api/events` via query parameters.
