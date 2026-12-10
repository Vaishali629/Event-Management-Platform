# Event Management Platform

## Local development

Requirements: Node.js/npm and a reachable MongoDB database.

1. In `backend/`, copy `.env.example` to `.env`.
2. Set `MONGO_URI` to your MongoDB connection string and set `JWT_SECRET` to a
   random secret of at least 32 characters. Keep `.env` private and do not
   commit it.
3. Install and start the backend:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

4. In a separate terminal, install and start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

   Open the Vite URL printed in the terminal (normally
   `http://localhost:5173`). The frontend uses the deployed Render API by default:
   `https://event-management-platform-ur8j.onrender.com/api`. Set `VITE_API_URL`
   in `frontend/.env` to override it.

## First administrator

Public registration creates attendee accounts. To create the initial
administrator, set `ADMIN_NAME`, `ADMIN_EMAIL`, and a unique
`ADMIN_PASSWORD` (at least 12 characters) in `backend/.env`, then run once from
`backend/`:

```powershell
npm run create-admin
```

Sign in with that account and use the admin dashboard to grant organizer
access. Do not share or commit administrator or database credentials.

## Checks

- Backend validation tests: `cd backend; npm test`
- Frontend production build: `cd frontend; npm run build`
- Frontend lint: `cd frontend; npm run lint`

## Frontend structure

- `src/App.jsx` defines application routes and authentication guards.
- `src/pages/` contains route-level screens; dashboard roles have separate pages.
- `src/components/` contains shared layout, event, and feedback components.
- `src/services/` keeps API operations grouped by feature.
- `src/AuthContext.jsx` and `src/useAuth.js` provide shared session state.
- `src/utils/` contains reusable formatting helpers.

Organizer workflow: an administrator grants organizer access, the organizer
creates an organization from the dashboard, then creates events linked to that
organization. Attendees register for published events.
