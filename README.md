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
React client → Redux thunk → Axios API service → Express API → Sequelize → PostgreSQL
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

The PostgreSQL schema is managed with Sequelize migrations. It includes Users, Profiles, Courses, Enrollments, Materials, Chats, Sessions, Quizzes, Questions, Options, QuizAttempts, and QuizAnswers.

Apply pending migrations without resetting existing data:

```bash
cd server
npx sequelize-cli db:migrate
```

## API Documentation

Swagger UI documents the REST API and JWT Bearer authentication.

- Local: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
- Production: [https://tea.nomadic-worker.my.id/api-docs](https://tea.nomadic-worker.my.id/api-docs)

For protected endpoints, select **Authorize** and enter the access token returned by a login endpoint.

## Testing

Run the backend integration suite with coverage:

```bash
cd server
npm run test:coverage
```

Latest verified result:

```text
Test Suites: 13 passed / 13 total
Tests:       133 passed / 133 total
Failed:      0

Statements: 95.04%
Branches:   90.73%
Functions:  95.00%
Lines:      96.86%
```

## Installation

Prerequisites: Node.js, npm, and PostgreSQL.

```bash
git clone https://github.com/alysayasmin/ip-alysayasmin.git
cd ip-alysayasmin
```

Set up and start the server:

```bash
cd server
cp .env.example .env
npm install
npx sequelize-cli db:migrate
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
DATABASE_URL=
JWT_SECRET=
JWT_EXPIRES_IN=
GOOGLE_CLIENT_ID=
GROQ_API_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
API_BASE_URL=
```

The client and server Google Client IDs must reference the same Google OAuth Web application. Add the deployed client origin to its Authorized JavaScript origins in Google Cloud Console.

## Deployment

- Client: **deployment URL must be verified and added before submission**
- Server: [https://tea.nomadic-worker.my.id](https://tea.nomadic-worker.my.id)
- Production Swagger: [https://tea.nomadic-worker.my.id/api-docs](https://tea.nomadic-worker.my.id/api-docs)

The client production build reads its API origin from `VITE_API_BASE_URL`.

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
    ├── migrations/
    ├── models/
    ├── routes/
    ├── services/
    ├── tests/
    └── package.json
```

## GitHub Workflow

The repository contains a `main` branch and an `aya` feature branch with meaningful commits. At the time of the final audit, no merge commit was present and the two branches remained divergent. Therefore, explicit evidence of the complete `branch → commit → merge` workflow requires manual verification in GitHub pull requests or completion of a legitimate merge through the normal project workflow.

## Author / Developer

Fitria Alysa Yasmin
