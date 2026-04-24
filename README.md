# KodraX

KodraX is a real-time collaborative code editor built with a React frontend and a Node.js backend. It is designed for authenticated room-based coding sessions, live code synchronization, shared execution results, and persistent room state stored in MongoDB.

## Project Summary

The app lets a user register or log in, create a collaboration room, invite others with a room link or room ID, edit code together in real time, and run code through Judge0. Room content is saved in the database so sessions can be restored later, and the original room owner is preserved when a room already exists.

## Main Features

- JWT-based authentication with access-token refresh flow
- Protected routes for dashboard, room, and editor pages
- Room creation with a unique room ID and room name
- Room joining by pasting a room ID or using an invite link
- Real-time code synchronization through Socket.IO
- Language switching inside the editor
- Default starter templates for each supported language
- Shared execution flow using Judge0 CE
- Execution state and output broadcast to room members
- Persisted room state on code changes, leave, and disconnect
- Dashboard view for rooms created by the current user
- Clipboard copy and share actions for room invites
- Participant list and join/leave notifications

## How The App Works

1. A user logs in or registers through the backend auth endpoints.
2. The frontend checks the current session before allowing access to protected routes.
3. A room is created or joined from the Room page using a room ID, room name, and username.
4. The editor connects to the Socket.IO server and loads the current room code and language.
5. Any code or language change is broadcast to other connected clients.
6. The current room state is saved in MongoDB so reconnecting users get the latest content.
7. Code execution runs through Judge0 and the resulting output is shared with the room.

## Tech Stack

- Frontend: React, Vite, React Router, Monaco Editor, Axios, Socket.IO client, React Toastify, React Hook Form
- Backend: Node.js, Express, Socket.IO, Mongoose, JWT, Morgan, CORS, cookie-parser
- Database: MongoDB
- Code execution: Judge0 CE

## Repository Structure

```text
KodraX/
├── Backend/
│   ├── package.json
│   ├── server.js
│   └── src/
│       ├── app.js
│       ├── socketIOserver.js
│       ├── config/
│       │   ├── config.js
│       │   └── database.js
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   └── room.controller.js
│       ├── models/
│       │   ├── room.model.js
│       │   └── user.model.js
│       └── routes/
│           ├── auth.routes.js
│           └── room.routes.js
└── Frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── socket.js
        ├── api/
        │   └── codeConfig.js
        ├── Constants/
        │   ├── Language.constant.js
        │   ├── Snippets.constant.js
        │   └── Socket.constant.js
        ├── components/
        ├── Pages/
        └── Routes/
```

## Frontend Details

The frontend is a Vite application organized around route-based pages and reusable editor components.

### Pages

- Home: landing page for unauthenticated users
- Login: user sign-in page
- Register: user registration page
- Dashboard: shows the current user profile and rooms they created
- Room: lets a user create a new room or join an existing one
- EditorPage: collaborative editor experience for a specific room
- PageNotFound: fallback route for unknown paths

### Core Components

- `UserProfileHeader`: user identity and account actions
- `Footer`: shared footer across pages
- `Client`: connected room participant list
- `Editor`: main editor layout wrapper
- `CodeEditor`: Monaco editor integration
- `LanguageSelector`: language selection UI
- `Output`: execution result display
- `AppToastContainer`: toast notifications

### Frontend Behavior

- Protected routes redirect to login if the session is invalid
- Logged-in users are redirected from login and register pages to the dashboard
- The Room page pre-fills the username from the profile when available
- The editor page supports copying the room ID, copying an invite link, and sharing through the browser share API when available
- The editor can reset the current buffer back to the language’s default snippet
- Execution status is tracked so the UI can show whether code is ready, running, or finished

## Backend Details

The backend entry point is `Backend/server.js`, which connects to MongoDB and starts the HTTP and Socket.IO server.

### API Routes

- `GET /api/auth/get-me` - get the current user
- `GET /api/auth/refresh-token` - refresh the access token
- `POST /api/auth/register` - register a new user
- `POST /api/auth/login` - log in a user
- `POST /api/auth/logout` - log out the user
- `POST /api/room/create` - create a room record
- `GET /api/room/mine` - get rooms created by the current user

### Socket Events

- `join`
- `joined`
- `disconnected`
- `code-change`
- `sync-code`
- `execution-start`
- `execution-result`
- `leave`

### Backend Behavior

- Room join loads existing room state or creates a new room record when needed
- The original room owner is preserved if the room already has owner metadata
- Code and language changes are saved immediately to the database
- Room state is also persisted on leave and on disconnect as a fallback
- Disconnect events remove the user from the active socket map and notify the room

## Supported Languages

The editor and Judge0 integration currently support:

- JavaScript
- Python
- Java
- C++
- C
- TypeScript
- PHP
- C#
- Ruby
- Go
- Swift
- Kotlin
- Rust
- R

Each language has a default code template so a room opens with a working starter snippet.

## Data Model

### User Collection

The user model stores:

- `username`
- `email`
- `phone`
- `github_username`
- `password`

### Room Collection

The room model stores:

- `roomId`
- `roomName`
- `code`
- `language`
- `createdBy`
- `createdByUserId`
- `createdByEmail`
- Timestamps for creation and updates

## Environment Variables

### Backend

Create a `.env` file inside `Backend/`.

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
NODE_ENV=development
BACKEND_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173
```

`PORT`, `MONGO_URI`, and `JWT_SECRET` are required by the backend config loader.

### Frontend

Create a `.env` file inside `Frontend/` if you need to override the defaults.

```env
VITE_CODE_EXECUTION_API_URL=https://ce.judge0.com
VITE_CODE_EXECUTION_BACKEND_URL=http://localhost:3000
```

`VITE_CODE_EXECUTION_API_URL` is used for Judge0, and `VITE_CODE_EXECUTION_BACKEND_URL` is used for auth and room API calls.

## Install And Run

### Backend

```bash
cd Backend
npm install
npm run dev
```

### Frontend

```bash
cd Frontend
npm install
npm run dev
```

### Production Build

```bash
cd Frontend
npm run build
```

## Typical User Flow

1. Register or log in.
2. Open the dashboard to see your created rooms.
3. Create a new room or join an existing one.
4. Share the room ID or invite link with another user.
5. Code together in the editor and watch changes sync live.
6. Run code and review the shared output.

## Notes For Future Maintenance

- Keep this README aligned with the current folder structure when files are added or renamed.
- Update the supported language list if a new Judge0 language is added.
- Update the socket event list if new collaboration events are introduced.
- Document any new environment variables when frontend or backend configuration changes.

## Author

Pardeep Shyoran

## License

MIT
