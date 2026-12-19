# InternTrack

InternTrack is a responsive MERN-stack internship application and career management platform.

## Features

- JWT authentication and user-scoped records
- Application CRUD, status history, search, filters, sorting and CSV export
- Dynamic dashboard and analytics
- Interview scheduling and management
- Calendar deadlines, interviews and follow-ups
- Stored notifications and follow-up reminders
- Profile editing and password changes
- Responsive light and dark themes

## Architecture

The React frontend communicates through Axios with Express REST APIs. Express validates and authorizes requests, then Mongoose stores user-owned data in MongoDB.

```text
React (Vite) -> REST API (Express) -> MongoDB (Mongoose)
                     |
                   JWT
```

## Database models

- `User`: identity and profile
- `Application`: application details and status history
- `Interview`: scheduling and preparation data
- `Notification`: in-app messages and read state
- `FollowUp`: follow-up date, action and completion state

## Project structure

```text
frontend/src/components
frontend/src/context
frontend/src/pages
frontend/src/services
backend/config
backend/controllers
backend/models
backend/routes
backend/middleware
backend/tests
```

## Local setup

### Prerequisites

- Node.js 20 or newer
- npm
- MongoDB local instance or MongoDB Atlas

### Backend

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run dev
```

Set `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN` and `CLIENT_URL` in `backend/.env`.

### Frontend

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

## MongoDB Atlas

1. Create an Atlas project and cluster.
2. Create a database user.
3. Allow the deployment or local machine IP.
4. Copy the connection string.
5. Set `MONGODB_URI=mongodb+srv://.../interntrack`.
6. Never commit `.env`.

## API overview

| Area | Methods | Base path |
|---|---|---|
| Auth | POST register/login, GET me, PUT profile | `/api/auth` |
| Applications | GET/POST, GET/PUT/DELETE `/:id` | `/api/applications` |
| Analytics | GET dashboard/monthly/status | `/api/analytics` |
| Interviews | GET/POST, PUT/DELETE `/:id` | `/api/interviews` |
| Notifications | GET, PUT read `/:id/read`, DELETE `/:id` | `/api/notifications` |
| Follow-ups | GET/POST, PUT/DELETE `/:id` | `/api/followups` |

All private endpoints require `Authorization: Bearer <token>`.

## Testing

```powershell
cd backend
npm test
```

The included Jest/Supertest suite verifies health, unknown-route handling and protected API access. Use MongoDB for end-to-end CRUD testing and Postman.

## Deployment

- Frontend: Vercel build command `npm run build`, output `dist`
- Backend: Render with start command `npm start`
- In Render, set `MONGODB_URI` to the Atlas connection URI, `JWT_SECRET` to a long random secret, `JWT_EXPIRES_IN` to `7d`, and `CLIENT_URL` to `https://interntrack-mern-git-main-sinch10.vercel.app`. Add `PORT` only if required by the hosting service.
- In Vercel, set `VITE_API_URL` to `https://interntrack-mern-q68h.onrender.com/api` for Production and Preview, then redeploy. The frontend normalizes a backend origin with or without one or more trailing `/api` path segments.
- Keep `MONGODB_URI` and `JWT_SECRET` only in Render environment variables. `VITE_*` variables are public and must never contain secrets.
- CORS allows the named Vercel frontend and local development origins; `CLIENT_URL` can add exact comma-separated origins without using a wildcard.
- Check `https://interntrack-mern-q68h.onrender.com/` or `/api/health` for the public health response. The API routes themselves are under `/api`.

Deployment verification performed for this change: the deployed Render `/api/health` endpoint returned HTTP 200. Vercel environment configuration, Atlas credentials/connectivity, authenticated workflows, and a production browser session cannot be verified from this workspace; configure the environment variables above and test those against the deployed services.

## Code0 documentation

Code0/VS Code extension evidence was not available in the workspace tools used for this implementation. This README therefore does not claim that Code0 generated or verified code. Before the assessment, record the actual Code0 prompts and screenshots for React generation, Express APIs, MongoDB integration, debugging and code review.

An honest development log should contain these five entries:

1. React component development: generated and audited with VS Code; independently verified with `npm run build`.
2. Express API development: implemented and inspected REST routes/controllers; verified health and protected-route behavior with Jest/Supertest.
3. MongoDB integration: Mongoose models and connection configuration added; live Atlas verification remains pending credential setup.
4. Debugging: fixed ownership/authorization gaps and CSV export behavior; rerun backend tests and frontend build after changes.
5. Refactoring and testing: added protected CSV export and user-owned record reference checks; lint/build/test results are recorded here only after execution.

## Known limitations

- Background scheduled reminders are not running; notification records are created on application/interview actions and are not auto-generated by a cron job.
- MongoDB Atlas credentials must be supplied by the user.
- The calendar does not create custom calendar events, but it displays real deadlines, interviews and follow-ups.
