# CIS 3339 Homework 1 – Student Management System (Vue 3 + Express + MongoDB)

A full-stack app for managing **students**, **courses**, and **enrollments**.

- **Frontend:** Vue 3 (Composition API, `<script setup>`), Vue Router, Pinia, built with Vite
- **Backend:** Node.js + Express 5 REST API
- **Database:** MongoDB Community Edition (local) via Mongoose

> The original assignment instructions are in [`ASSIGNMENT.md`](ASSIGNMENT.md).

---

## Required software

| Software | Version |
| --- | --- |
| Node.js | 20.19+ or 22.12+ (22 LTS recommended) |
| npm | 10+ (comes with Node.js) |
| MongoDB Community Edition | 6.0 or newer, running locally on port 27017 |

## Environment variables

Configuration lives in the committed [`.env`](.env) file in the **project root**:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Local MongoDB connection string. The database does **not** need to exist. |
| `PORT` | Port the Express server listens on (default `3000`). |

No passwords or cloud credentials are used.

## Start MongoDB Community Edition

Make sure the MongoDB service is running before starting the app:

- **Windows:** MongoDB is usually installed as a service and starts automatically. If not: open *Services* → start **MongoDB Server**, or run `net start MongoDB` in an administrator terminal.
- **macOS (Homebrew):** `brew services start mongodb-community`
- **Linux:** `sudo systemctl start mongod`

You do **not** need to create the database, collections, or indexes. On startup the server connects and calls `Model.init()` for every model, which creates the `students`, `courses`, and `enrollments` collections and their unique indexes automatically. If MongoDB is not running yet, the server keeps retrying every 5 seconds and the API answers `503` with a clear message until it connects.

## Install, build, and run (production)

Run these commands from the **project root**:

```bash
npm install      # installs backend + frontend dependencies (npm workspaces)
npm run build    # builds the Vue app into frontend/dist
npm start        # starts Express, which serves the API and the built app
```

Then open **http://localhost:3000** in a browser.

Express serves the built files from `frontend/dist` and returns `index.html` for any other non-API URL, so refreshing a page like `http://localhost:3000/courses` works (no 404).

### Development mode (optional)

Two terminals, both from the project root:

```bash
npm run dev:backend    # Express with auto-restart on http://localhost:3000
npm run dev:frontend   # Vite dev server with hot reload on http://localhost:5173
```

The Vite dev server forwards `/api` requests to Express (see `frontend/vite.config.js`).

---

## Features

| Area | What you can do |
| --- | --- |
| **Students** | Add (name, student ID, phone, ZIP); search by name (partial, case-insensitive) or exact ID; list; delete |
| **Courses** | Add (course ID, name); list all with enrollment counts; delete |
| **Enrollments** | Pick an existing student and course from dropdowns loaded from the API; enroll; list students in a selected course; unenroll |

**Validation & integrity**

- Required fields and formats are checked in the browser *and* on the server (Mongoose schemas).
- Duplicate student IDs, course IDs, and enrollments are rejected with `409 Conflict`. Unique indexes in MongoDB guarantee this even under concurrent requests.
- Course IDs are normalized (`cis  3339` → `CIS 3339`) so they can't be duplicated by changing case or spacing.
- An enrollment can only reference an existing student and course (`404` otherwise).
- Deleting a student deletes that student's enrollments; deleting a course deletes that course's enrollments.

## REST API

All responses are JSON. Errors look like `{ "error": "message", "details": { "field": "message" } }`.

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| GET | `/api/health` | Server and database status | 200 |
| GET | `/api/students?search=text` | List students (optionally filtered) | 200 |
| GET | `/api/students/:id` | One student + their courses | 200 |
| POST | `/api/students` | Create `{ name, studentId, phone, zip }` | 201 |
| DELETE | `/api/students/:id` | Delete student **and their enrollments** | 200 |
| GET | `/api/courses` | List courses with `enrollmentCount` | 200 |
| GET | `/api/courses/:id/students` | Roster of a course | 200 |
| POST | `/api/courses` | Create `{ courseId, name }` | 201 |
| DELETE | `/api/courses/:id` | Delete course **and its enrollments** | 200 |
| GET | `/api/enrollments` | List enrollments (populated) | 200 |
| POST | `/api/enrollments` | Create `{ studentId, courseId }` (MongoDB `_id`s) | 201 |
| DELETE | `/api/enrollments/:id` | Remove one enrollment | 200 |

Error codes: `400` validation / bad id / bad JSON · `404` not found · `409` duplicate · `503` database unavailable · `500` unexpected.

## Project structure

```
.
├── .env                     # committed local configuration (no secrets)
├── package.json             # root scripts: build / start (npm workspaces)
├── backend/
│   ├── server.js            # loads .env, starts Express, connects to MongoDB
│   └── src/
│       ├── app.js           # Express app: API routes, static files, SPA fallback
│       ├── db.js            # connection with retry + automatic collection/index creation
│       ├── httpError.js     # HttpError + findByIdOr404 helper
│       ├── middleware/      # errorHandler (status codes), requireDb (503)
│       ├── models/          # Student, Course, Enrollment (Mongoose schemas)
│       └── routes/          # students, courses, enrollments
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.js          # creates the app, installs Pinia + Router
        ├── App.vue          # layout: header/nav, <RouterView>, toasts
        ├── api/             # fetch wrapper + endpoint functions
        ├── router/          # routes: /students, /courses, /enrollments, 404
        ├── stores/          # Pinia: students, courses, enrollments, notifications
        ├── components/
        │   ├── layout/      # AppHeader, ToastContainer
        │   ├── ui/          # FormField, SelectField, StatusMessage (reusable)
        │   ├── students/    # StudentForm, StudentSearch, StudentTable
        │   ├── courses/     # CourseForm, CourseTable
        │   └── enrollments/ # EnrollmentForm, CourseRoster
        ├── utils/validation.js
        └── views/           # StudentsView, CoursesView, EnrollmentsView, NotFoundView
```

## Inspecting the data in MongoDB

```bash
mongosh cis3339_homework1
db.students.find()
db.courses.find()
db.enrollments.find()
```

(Or open `mongodb://127.0.0.1:27017` in MongoDB Compass.)

## Troubleshooting

- **"Cannot reach the database" in the app / "MongoDB connection failed" in the terminal:** start MongoDB (see above). The server reconnects automatically, so there's no need to restart it.
- **"The frontend has not been built yet":** run `npm run build`, then `npm start`.
- **`Port 3000 is already in use`:** stop the other process or change `PORT` in `.env`.
- **A dependency is missing:** run `npm install` from the project root.
