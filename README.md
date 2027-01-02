# Leafnote

Leafnote is a simple, calm notes app. You sign up, log in and keep your own private notes. You can format them with headings, lists and bold text, search through them, and download them as a Word file whenever you want.

I built it with the MERN stack: MongoDB, Express, React and Node.js.

## What it can do

You create an account and log in with your email and password. Your login is kept with a JWT token and your password is stored hashed with bcrypt.

Once you're in, the sidebar takes you to three places. The dashboard shows how many notes you have, how many you edited this week and your most recent ones. My notes shows every note as a card. From there you can write a new one, edit or delete it, search by title or content, sort by newest, oldest or A to Z, and filter by colour. Each note can have one of six colours, and you can pin a note so it always stays at the top. My profile shows your details. You can add a phone number, date of birth, a short line about yourself and change your password.

Notes use a rich text editor, so bold, italics, headings, lists, quotes and checklists all work. A live word count with reading time shows under the editor, and you get a warning if you try to cancel with unsaved changes. The server cleans the HTML before saving and the browser cleans it again before showing it, so nobody can sneak a script into a note.

You can export all your notes to one Word (.docx) file, with each note starting on a new page. You can also import a Word file: every Heading 1 in it becomes a new note, and a document without headings comes in as one note named after the file. Formatting like bold, headings and lists is kept both ways.

Every note belongs to exactly one person. Even if someone guesses a note's id, they get "not found" instead of your note.

Behind the scenes, Pino logs every request, every error and things like logins, imports and password changes. A global error handler makes sure the app always answers with a clear message instead of crashing.

## How it's built

The `backend` folder is an Express 5 API. It has controllers for auth and notes, middleware for checking tokens and validating input, Mongoose models for users and notes, and the error handler and logger setup.

The backend uses html-to-docx to build Word files and mammoth to read them.

The `frontend` folder is a React 19 app made with Vite and styled with Tailwind CSS. React Router handles the pages, Tiptap powers the editor, and DOMPurify cleans note HTML in the browser.

## Running it on your machine

You'll need Node.js ^22.18.0 or 24.11.0 or newer, and a MongoDB database. A free MongoDB Atlas cluster works fine.

Start with the backend. Go into the `backend` folder and run `npm install`. Then copy `.env.example` to `.env` and fill it in:

- `MONGODB_URI` is your database connection string.
- `MONGODB_TEST_URI` is a second, separate database for tests, because the tests clear it. Its name must contain `test`, for example `leafnote-test`.
- `JWT_SECRET` should be a long random string. `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` makes a good one.

The other values can stay as they are. Run `npm run dev`, and the API starts at http://localhost:5000/api. Visiting http://localhost:5000/api/health tells you whether it's connected to the database.

Then the frontend. Open a second terminal in the project root (not inside `backend`), go into `frontend`, run `npm install` and then `npm run dev`, and open http://localhost:5173.

## The API

Everything lives under `/api`. Signing up is `POST /auth/register` and logging in is `POST /auth/login`. Both give you back a token.

Every other route needs that token in an `Authorization: Bearer <token>` header:

- `GET /auth/me` returns who you are.
- `PUT /auth/profile` updates your details.
- `PUT /auth/password` changes your password.

Notes are at `/notes`. `GET` lists them and accepts `search`, `sort` (`newest`, `oldest` or `title`), `period` (`week` or `month`) and `color` (`green`, `blue`, `yellow`, `pink`, `purple` or `grey`). Pinned notes always come first. `POST` creates one and `PUT` updates one, and both accept `title`, `content`, `color` and `pinned` (`true` or `false`). `GET`, `PUT` and `DELETE` on `/notes/:id` read, update and delete a single note. `GET /notes/export` downloads all your notes as a Word file and `GET /notes/:id/export` downloads one note.`POST /notes/import` takes a Word file (sent as the request body with the header `Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document`) and turns it into notes. You can add `?title=` to name a note when the file has no headings.

## Tests and code quality

The backend is tested with Mocha, Chai and Supertest, which run real requests against a test database. In `backend`, run `npm test`, or `npm run test:coverage` for a coverage report.

The frontend is tested with Jest and React Testing Library, which click and type through the pages like a user would. In `frontend`, run `npm test`, or `npm run test:coverage`.

Both folders also have `npm run lint` for ESLint.

For SonarQube, start a local SonarQube server (for example `docker run -d --name sonarqube -p 9000:9000 sonarqube:community`). Create a project with the key `leafnote` and generate a token. Then make fresh coverage reports in both folders, and from the project root run `npx @sonar/scan` with the token set in the `SONAR_TOKEN` environment variable. The settings live in `sonar-project.properties`.