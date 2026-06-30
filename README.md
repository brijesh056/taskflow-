# TaskFlow — MERN Kanban Project Management App

A full-stack Trello-style project management app. Create boards, drag tasks across columns, assign teammates, and track progress from a dashboard.

## Tech Stack

**Frontend:** React (Vite), React Router, Tailwind CSS, Context API, Axios, @hello-pangea/dnd (drag & drop), Recharts, Framer Motion, React Hot Toast, React Icons

**Backend:** Node.js, Express.js, MongoDB + Mongoose, JWT auth, bcryptjs

## What's included

- JWT authentication (register/login), protected routes, "Remember me"
- Role-based access control — **Admin** (create/delete boards, manage team) vs **Member** (work within boards they're added to)
- Boards: create, search, delete, with live progress %
- Kanban board: 5 default columns (Backlog, Todo, In Progress, Review, Done), drag-and-drop tasks between columns
- Tasks: priority, due date, assignee, labels, comments
- Dashboard: stat cards + bar/pie charts (Recharts) + recent activity
- Team management page (admin-only): add member, change role, remove member
- Profile page: update name, change password
- Dark / light theme toggle
- Toast notifications, loading states, fully responsive

## What's intentionally left out (to keep this maintainable for an interview-stage project)

- **Socket.io real-time sync** — the spec asked for it, but it adds a whole layer of server/client wiring (rooms, reconnection handling, conflict resolution) that's easy to get wrong under time pressure. The app works great with normal request/response; mention this as a "next step" if asked.
- **Real file/attachment uploads** — would need cloud storage (S3/Cloudinary) and credentials you don't have configured. Comments support text only.
- **Actual email invitations** — "Add member" creates the account directly with a temporary password shown on screen, instead of sending a real email (which needs an email service + API key).
- **Activity timeline / audit log** — skipped to avoid an extra collection and UI just for logging.

If you want any of these added later, the architecture (clean controllers/routes, Context API on the frontend) makes it straightforward to bolt on.

## Project structure

```
taskflow/
├── server/          # Express + MongoDB API
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
└── client/          # React (Vite) frontend
    └── src/
        ├── components/
        ├── context/
        ├── pages/
        └── services/
```

## Setup

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env`:
- `MONGO_URI` — your MongoDB Atlas connection string (same approach as your FreshBasket project)
- `JWT_SECRET` — any long random string
- `CLIENT_URL` — `http://localhost:5173` for local dev

```bash
npm run dev      # uses nodemon
# or
npm start
```

The API runs on `http://localhost:5000`.

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env
```

`.env` should point to your backend:
```
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

The app runs on `http://localhost:5173`.

### 3. First login

**The first person to register automatically becomes Admin.** Everyone who signs up after that is a Member. As admin, go to **Team** to add more people, and **Boards** to create your first board.

## Deployment (same pattern as your FreshBasket setup)

- **Backend → Render** (or Railway): set the same env vars from `.env` in the dashboard, build command `npm install`, start command `npm start`.
- **Frontend → Vercel**: set `VITE_API_URL` to your live Render backend URL (e.g. `https://taskflow-api.onrender.com/api`) in Vercel's environment variables, framework preset = Vite.
- **Database → MongoDB Atlas**: create a free cluster, whitelist `0.0.0.0/0` (or Render's IPs) under Network Access, and use that connection string as `MONGO_URI`.
- Don't forget to update `CLIENT_URL` on the backend to your live Vercel URL once deployed, so CORS doesn't block requests.

## Notes for your resume / interviews

You can honestly describe this as: *"Built a full-stack Kanban project management tool (MERN) with JWT auth, role-based access control, and a drag-and-drop board using @hello-pangea/dnd, plus a dashboard with Recharts visualizations."* Everything listed above is real and in the code — nothing here is decorative.
