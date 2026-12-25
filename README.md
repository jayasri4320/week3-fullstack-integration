# Week 3 – Full Stack Integration

A single-folder project containing all three Week 3 requirements:

1. **Full Stack To-Do Application** – React frontend connected to Express/MongoDB API, JWT authentication, task CRUD and React Router protected pages.
2. **Image Upload Feature** – Multer upload endpoint, image preview before upload, and uploaded image gallery.
3. **Mini Project: Task Manager** – Login/register, task status/priority, search and status filtering.

## Requirements
- Node.js 18+
- MongoDB local installation or MongoDB Atlas connection string

## Folder structure
```text
week3-fullstack-integration/
├── client/                 # React + Vite
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── App.jsx
│       └── main.jsx
├── server/                 # Express API
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   └── server.js
├── package.json
└── README.md
```

## Setup (PowerShell / Windows)

1. Extract this ZIP and open the `week3-fullstack-integration` folder in VS Code.
2. Open a terminal in that folder and run:
   ```powershell
   npm install
   npm install --prefix server
   npm install --prefix client
   ```
3. Copy `server/.env.example` to `server/.env` and update `MONGO_URI`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/week3_task_manager
   JWT_SECRET=replace_this_with_a_long_random_secret
   CLIENT_URL=http://localhost:5173
   ```
   For Atlas, use your MongoDB Atlas connection string instead.
4. Start both frontend and backend:
   ```powershell
   npm run dev
   ```
5. Open **http://localhost:5173**.

If PowerShell blocks `npm`, use `npm.cmd` in place of `npm`.

## API endpoints
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Create account | No |
| POST | `/api/auth/login` | Login and receive JWT | No |
| GET | `/api/auth/me` | Current user | Yes |
| GET | `/api/tasks` | List own tasks; supports `?status=Pending&search=...` | Yes |
| POST | `/api/tasks` | Create task | Yes |
| PUT | `/api/tasks/:id` | Update task | Yes |
| DELETE | `/api/tasks/:id` | Delete task | Yes |
| POST | `/api/uploads` | Upload image using Multer | Yes |
| GET | `/api/uploads` | List own uploaded images | Yes |

## Notes
- The frontend uses Axios and React Context for authentication.
- React Router protects the dashboard; unauthenticated users are sent to the login page.
- Passwords are hashed with bcryptjs. JWT tokens are sent as Bearer tokens.
- Tasks and uploaded-image metadata are stored in MongoDB. Image files are stored in `server/uploads/`.
- Never upload `.env`, database credentials, or real user data to GitHub.
- This is an educational starter project. For production, add rate limiting, stricter validation, cloud image storage, and HTTPS.
