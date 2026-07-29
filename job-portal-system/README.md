# Job Portal Management System

A backend REST API built with **Node.js**, **Express**, and **MongoDB (Mongoose)** that allows users to:

- Apply for a job
- Search for a particular job (by keyword: title, company, location, description, category)
- List all available jobs (with pagination and filters)
- Delete/withdraw a previously submitted application

---

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose ODM
- dotenv for environment configuration
- cors for cross-origin support

---

## Project Structure

```
job-portal-system/
├── config/
│   └── db.js               # MongoDB connection setup
├── controllers/
│   ├── jobController.js     # Business logic for jobs
│   └── applicationController.js  # Business logic for applications
├── models/
│   ├── Job.js               # Job schema
│   └── Application.js       # Application schema
├── routes/
│   ├── jobRoutes.js
│   └── applicationRoutes.js
├── middleware/
│   └── errorHandler.js      # Centralized error handling
├── server.js                 # App entry point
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
   Copy `.env.example` to `.env` and update values if needed:
   ```bash
   cp .env.example .env
   ```
   ```
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/job_portal_db
   ```
   You can use a local MongoDB instance or a free MongoDB Atlas cluster — just paste the connection string into `MONGO_URI`.

3. **Run the server**
   ```bash
   npm run dev      # with nodemon (auto-restart)
   # or
   npm start
   ```

   The API will be available at `http://localhost:5000`.

---

## API Endpoints

### Jobs

| Method | Endpoint              | Description                              |
|--------|-----------------------|------------------------------------------|
| POST   | `/api/jobs`            | Create/post a new job                    |
| GET    | `/api/jobs`            | List all available jobs (supports `?page=&limit=&jobType=&category=&location=`) |
| GET    | `/api/jobs/search?q=`  | Search jobs by keyword                   |
| GET    | `/api/jobs/:id`        | Get a single job by ID                   |
| PUT    | `/api/jobs/:id`        | Update a job posting                     |
| DELETE | `/api/jobs/:id`        | Delete a job posting                     |

**Sample request body for creating a job (`POST /api/jobs`):**
```json
{
  "title": "Backend Developer Intern",
  "company": "TechNova Pvt Ltd",
  "location": "Bengaluru, India",
  "description": "Work on REST APIs using Node.js and Express.",
  "salary": 25000,
  "jobType": "Internship",
  "category": "Software Development"
}
```

### Applications

| Method | Endpoint                     | Description                                  |
|--------|------------------------------|-----------------------------------------------|
| POST   | `/api/applications`           | Apply for a job                              |
| GET    | `/api/applications`           | List all applications (`?jobId=` or `?email=` to filter) |
| GET    | `/api/applications/:id`       | Get a single application                     |
| PUT    | `/api/applications/:id`       | Update application status (Shortlisted/Rejected/Hired) |
| DELETE | `/api/applications/:id`       | Delete/withdraw a previously applied application |

**Sample request body for applying (`POST /api/applications`):**
```json
{
  "jobId": "666f1b2e5f1b2c0012345678",
  "applicantName": "Naitik Sharma",
  "applicantEmail": "naitik@example.com",
  "resumeLink": "https://drive.google.com/my-resume",
  "coverLetter": "I am excited to apply for this role..."
}
```

> Note: A single email cannot apply to the same job twice (enforced via a unique compound index at the database level).

---

## Testing the API

You can test all endpoints using **Postman**, **Thunder Client** (VS Code extension), or **curl**. Example:

```bash
curl -X GET http://localhost:5000/api/jobs
```

A ready-to-import Postman collection is included: `Job-Portal.postman_collection.json`.

---

## Notes for Submission

- Error handling is centralized via `middleware/errorHandler.js`, covering validation errors, duplicate applications, and invalid IDs.
- The Job model uses a MongoDB **text index** on `title`, `company`, `location`, `description`, and `category` for efficient keyword search, with a regex fallback for partial matches.
- Pagination is supported on the job listing endpoint via `page` and `limit` query params.
- In a production system, job creation/update/delete would be restricted to an authenticated admin/recruiter role — this can be added using JWT middleware (see the Event Management System project for a JWT + role-based auth reference implementation).
