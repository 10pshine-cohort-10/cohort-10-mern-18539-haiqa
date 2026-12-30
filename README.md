# Leafnote

Leafnote is a full-stack notes app built with the MERN stack. Each user signs up, logs in and manages their own private notes with a rich text editor.

## Features

- Sign up, log in and log out with JWT authentication
- Every note belongs to one user, and nobody else can read or change it
- Create, edit and delete notes with a rich text editor (bold, italic, headings, lists, quotes)
- Search notes by title or content
- Dashboard with note stats and recent notes
- Profile page with editable details (name, phone, date of birth, about me) and password change
- Logging of requests, errors and user actions with Pino
- Global error handling middleware with clear error messages
- Input validation and HTML sanitizing on the server
- Backend tests with Mocha, Chai and Supertest, and frontend tests with Jest and React Testing Library
- Code quality analysis with SonarQube

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, React Router, Tiptap, DOMPurify |
| Backend | Node.js, Express 5, Mongoose, JWT, bcrypt, sanitize-html |
| Database | MongoDB Atlas |
| Logging | Pino, pino-http |
| Testing | Mocha, Chai, Supertest, c8, Jest, React Testing Library |
| Quality | ESLint, SonarQube |

## Project structure

```
backend/
  src/
    config/        database and logger setup
    controllers/   request handlers for auth and notes
    middleware/    auth check, validation, error handler
    models/        User and Note schemas
    routes/        API routes
    utils/         token and HTML sanitizing helpers
  test/            Mocha tests
frontend/
  src/
    api/           API calls
    components/    reusable UI parts
    context/       login state
    pages/         Login, Signup, Dashboard, Notes, Note editor, Profile
  test/            Jest tests
sonar-project.properties
```

## Getting started

You need Node.js ^22.18.0 or 24.11.0 or newer, and a MongoDB database (MongoDB Atlas works).

### Backend

```
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and fill in the values:

| Variable | What it is |
|---|---|
| `PORT` | Port for the API, default `5000` |
| `MONGODB_URI` | Your MongoDB connection string |
| `MONGODB_TEST_URI` | A separate database for tests, whose name must contain `test`, for example `leafnote-test` (tests delete its data) |
| `JWT_SECRET` | A long random secret for signing tokens |
| `JWT_EXPIRES_IN` | How long a login lasts, for example `7d` |
| `CLIENT_URL` | Frontend address, default `http://localhost:5173` |
| `LOG_LEVEL` | Pino log level, for example `info` |

```
npm run dev
```

The API runs at http://localhost:5000/api. Check http://localhost:5000/api/health to see if it is connected to the database.

### Frontend

Open a second terminal in the project root (not inside `backend`), then run:

```
cd frontend
npm install
npm run dev
```

The app opens at http://localhost:5173. If your API runs somewhere else, copy `frontend/.env.example` to `frontend/.env` and change `VITE_API_URL`.

## API

All note and profile routes need the header `Authorization: Bearer <token>`.

| Method | Route | What it does |
|---|---|---|
| GET | `/api/health` | Server and database status |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in and get a token |
| GET | `/api/auth/me` | Get the logged-in user |
| PUT | `/api/auth/profile` | Update name, bio, phone, date of birth |
| PUT | `/api/auth/password` | Change password |
| GET | `/api/notes?search=` | List your notes, with optional search |
| POST | `/api/notes` | Create a note |
| GET | `/api/notes/:id` | Get one note |
| PUT | `/api/notes/:id` | Update a note |
| DELETE | `/api/notes/:id` | Delete a note |

## Tests

| Command | Folder | What it runs |
|---|---|---|
| `npm test` | backend | Mocha API tests (needs `MONGODB_TEST_URI`) |
| `npm run test:coverage` | backend | Same tests with a coverage report |
| `npm test` | frontend | Jest component tests |
| `npm run test:coverage` | frontend | Same tests with a coverage report |
| `npm run lint` | both | ESLint |

## SonarQube

1. Start SonarQube on your computer, for example with Docker: `docker run -d --name sonarqube -p 9000:9000 sonarqube:community`
2. Open http://localhost:9000, log in, create a local project with the key `leafnote` and generate a token
3. Run `npm run test:coverage` in both `backend` and `frontend`
4. From the project root, set the token as the `SONAR_TOKEN` environment variable and run `npx @sonar/scan`

The settings are in `sonar-project.properties`.

## Note

Parts of this project were built with AI help, as allowed by the mentor.
