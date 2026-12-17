# TeA - Teacher Assistant

## About

TeA is a client-server education platform for Teachers and Students. It combines course and learning-material management with AI-assisted material generation, quizzes, enrollment, analytics, and protected role-based access.

## Main Features

- Manual registration and login for Teacher and Student accounts
- Google Sign-In with server-side credential verification
- Teacher and Student dashboards
- Course CRUD and student enrollment
- Learning-material CRUD and file attachments
- Groq-assisted learning-material generation
- Learning-session management
- Manual and AI-assisted quiz management
- Quiz submission, server-side scoring, and basic course analytics
- Profile management and Cloudinary image/file uploads
- Context-restricted Ask TeA learning assistance and chat history

## AI Feature

Teachers can provide a topic, grade, duration, difficulty, and additional instructions to generate a learning-material draft:

```text
Teacher input
    ↓
TeA backend
    ↓
Groq API
    ↓
Generated learning material
    ↓
Teacher preview and edit
    ↓
Explicit save to PostgreSQL
```

Groq is called only by the backend. Generated material is returned as a preview and is not persisted until the Teacher reviews and saves it.

## Tech Stack

### Client

- Vite and React.js
- React Router
- Redux Toolkit and React Redux
- Axios

### Server

- Node.js and Express
- PostgreSQL and Sequelize
- JWT and bcryptjs
- Jest and Supertest
- Swagger / OpenAPI

## Architecture

TeA separates the Vite/React client from the Express REST API. The server owns authentication, authorization, persistence, validation, and third-party credentials.

```text
React client → Redux thunk → Axios API service → Express API → Mongoose → MongoDB
```

## Redux State Management

Application server data uses Redux as the client-side single source of truth. Components dispatch `createAsyncThunk` actions with `useDispatch`, then consume resulting state with `useSelector`. All requests share the centralized Axios instance in `client/src/services/api.js`.

Local UI state—such as modal visibility, form input, tabs, and temporary file selection—remains inside the relevant component.

Current Redux slices cover authentication, courses, materials, enrollment, AI, chat, and administration.

## Third-Party Integrations

- **Google Sign-In:** the client receives a Google credential and sends it to the server. The server verifies it with `google-auth-library` before issuing a TeA JWT.
- **Groq AI:** server-side generation of learning-material and quiz previews using `GROQ_API_KEY`.
- **Cloudinary:** server-side image and document uploads. The database stores returned URLs; Cloudinary credentials are never sent to the client.

## Database

TeA stores data in MongoDB through Mongoose models (`server/models`). Collections: `users` (with an embedded profile), `courses`, `enrollments`, `materials`, `chats`, `sessions`, `quizzes` (questions and options embedded, versioned once students have attempted them), and `quizAttempts` (answers embedded). Indexes are created automatically on startup; there are no migrations to run.

Resource ids are MongoDB ObjectIds (24-character hex strings). Students join a class with its course code, shown on the teacher's class card.

Admins cannot self-register. On startup the server creates the first Admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` if that account does not exist yet; an existing account is never changed.

Load demo data (idempotent; every demo account uses password `123456`):

```bash
cd server
npm run seed
```

## API Documentation

Swagger UI documents the REST API and JWT Bearer authentication.

- Local: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
- Production: [https://tea.nomadic-worker.my.id/api-docs](https://tea.nomadic-worker.my.id/api-docs)

For protected endpoints, select **Authorize** and enter the access token returned by a login endpoint.

## Testing

Tests use an in-memory MongoDB (`mongodb-memory-server`), so no database setup is needed. Run the backend integration suite with coverage:

```bash
cd server
npm run test:coverage
```

Latest verified result:

```text
Test Suites: 13 passed / 13 total
Tests:       137 passed / 137 total
Failed:      0

Statements: 96.59%
Branches:   92.50%
Functions:  99.15%
Lines:      97.62%
```

## Installation

Prerequisites: Node.js, npm, and a MongoDB database (for example a free MongoDB Atlas cluster).

```bash
git clone https://github.com/alysayasmin/ip-alysayasmin.git
cd ip-alysayasmin
```

Set up and start the server:

```bash
cd server
cp .env.example .env
npm install
npm run seed   # optional demo data
npm run dev
```

In another terminal, set up and start the client:

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

## Environment Variables

Do not commit `.env` files or real credentials. Configure these variables in local and hosting environments.

Client (`client/.env`):

```env
VITE_API_BASE_URL=
VITE_GOOGLE_CLIENT_ID=
```

Server (`server/.env`):

```env
PORT=
NODE_ENV=            # production on the hosting server
MONGODB_URI=         # e.g. mongodb+srv://user:pass@cluster.mongodb.net/tea_prod
MONGODB_DATABASE=    # production only: required if MONGODB_URI has no database name
ADMIN_EMAIL=         # first Admin account, created on startup if missing
ADMIN_PASSWORD=
ADMIN_NAME=
JWT_SECRET=          # production: random, 32+ characters, or the server refuses to start
JWT_EXPIRES_IN=
CORS_ORIGIN=         # comma-separated client origins allowed to call the API (e.g. the Vercel URL)
GOOGLE_CLIENT_ID=
GROQ_API_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
API_BASE_URL=
```

The client and server Google Client IDs must reference the same Google OAuth Web application. Add the deployed client origin to its Authorized JavaScript origins in Google Cloud Console.

## Deployment

- Client: [https://tea-teacher-assistant.vercel.app](https://tea-teacher-assistant.vercel.app) (Vercel, root `client/`)
- API: [https://tea-api-five.vercel.app](https://tea-api-five.vercel.app) (Vercel serverless function `server/api/index.js`, region `sin1`)
- Production Swagger: [https://tea-api-five.vercel.app/api-docs](https://tea-api-five.vercel.app/api-docs)
- Database: MongoDB Atlas, database `tea_prod`

Step-by-step guide (Indonesian): [DEPLOY.md](DEPLOY.md).

The client production build reads its API origin from `VITE_API_BASE_URL`, so redeploy the client after the API URL changes.

Production hardening built into the API: startup refuses a missing or weak `JWT_SECRET`, CORS is limited to `CORS_ORIGIN`, `helmet` security headers, and rate limits (10 failed logins per 15 minutes and 10 sign-ups per hour per IP, 30 AI requests per 10 minutes per user).

## Project Structure

```text
ip-alysayasmin/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
└── server/
    ├── config/
    ├── controllers/
    ├── docs/
    ├── helpers/
    ├── middlewares/
    ├── models/
    ├── routes/
    ├── scripts/
    ├── services/
    ├── tests/
    └── package.json
```

## GitHub Workflow

The repository contains a `main` branch and an `aya` feature branch with meaningful commits. At the time of the final audit, no merge commit was present and the two branches remained divergent. Therefore, explicit evidence of the complete `branch → commit → merge` workflow requires manual verification in GitHub pull requests or completion of a legitimate merge through the normal project workflow.

## Author / Developer

Fitria Alysa Yasmin
