# 🚀 KodraX – Real-Time Collaborative Code Editor

KodraX is a **real-time collaborative code editor** that allows multiple users to write and edit code simultaneously in a shared environment. It provides instant synchronization, cursor awareness, secure authentication, and scalable architecture using modern web technologies.

---

## 📌 Features

### 🔥 Core Features

- ⚡ Real-time collaborative editing using WebSockets
- 👥 Multi-user cursor awareness and presence tracking
- 🏠 Room-based collaboration with unique session IDs
- 🎨 Syntax highlighting with Monaco Editor
- 🔐 Secure authentication using JWT
- 🗂 Code persistence and version history
- 📡 Low latency synchronization (<200ms target)
- 📱 Responsive UI (Desktop, Tablet, Mobile)

### 🧠 Advanced Features

- Microservices architecture
- Role-based access control (Admin, Editor, Viewer)
- Scalable backend using Redis Pub/Sub
- Conflict resolution using OT / CRDT principles
- Modular architecture for future extensibility

---

## 🏗️ System Architecture

Frontend (React + Monaco Editor)
        │
REST APIs + WebSockets (Socket.IO)
        │
Backend Microservices (Node.js + Express)
   ├── Auth Service
   ├── Room Service
   └── Collaboration Service
        │
Database Layer
   ├── MongoDB
   └── Redis

---

## 🛠️ Tech Stack

### Frontend
- React.js
- Monaco Editor
- HTML5 / CSS3 / JavaScript

### Backend
- Node.js
- Express.js
- Socket.IO
- JWT Authentication

### Database
- MongoDB
- Redis

### Deployment
- Docker / Kubernetes (optional)
- AWS / Azure / Vercel

---

## 📂 Project Modules

### Authentication Module
- User registration and login
- JWT-based session management
- Role-based permissions

### Room Management
- Create and join collaborative rooms
- Unique UUID room identification
- Participant management

### Collaboration Module
- Real-time code synchronization
- Cursor tracking
- Conflict resolution algorithms
- Broadcasting updates

### Persistence Module
- Code snapshots stored in MongoDB
- Version history and rollback

### Dashboard
- Active rooms overview
- User activity monitoring

---

## ⚙️ Installation & Setup

### Prerequisites

- Node.js (>= 16)
- MongoDB
- Redis (optional)
- npm or yarn

### Clone Repository

```bash
git clone https://github.com/your-username/kodrax.git
cd kodrax
```

### Install Dependencies

Backend:

```bash
cd server
npm install
```

Frontend:

```bash
cd client
npm install
```

### Environment Variables

Create a `.env` file in the server folder:

```
PORT=5000
MONGO_URI=your_mongodb_connection
JWT_SECRET=your_secret_key
REDIS_URL=your_redis_url
```

### Run Application

Backend:

```bash
npm run dev
```

Frontend:

```bash
npm start
```

---

## 🚀 Usage

1. Register or login
2. Create a collaboration room
3. Share room link with others
4. Start coding together in real time

---

## 🧪 Testing

- Unit Testing (Jest, Mocha)
- Integration Testing
- System Testing
- Performance Testing
- Security Testing

---

## 📊 Performance Goals

- Synchronization latency: < 200ms
- High concurrency support
- Efficient memory usage
- Scalable distributed services

---

## 🔐 Security Features

- JWT Authentication
- HTTPS communication
- Role-based access control
- Secure WebSocket connections
- Input validation

---

## 🔮 Future Scope

- 💬 Integrated live chat
- 📁 File explorer support
- ▶️ Code execution environment
- ☁️ Cloud deployment with load balancing
- 🤖 AI-assisted coding
- 🏢 Commercial SaaS version

---

## 📸 Screenshots

(Add your screenshots here)

```
/screenshots/editor.png
/screenshots/dashboard.png
/screenshots/login.png
```

---

## 📁 Folder Structure

```
kodrax/
│── client/
│   ├── src/
│   ├── components/
│   └── pages/
│
│── server/
│   ├── controllers/
│   ├── services/
│   ├── models/
│   └── routes/
│
│── README.md
│── package.json
```

---

## 👨‍💻 Author

**Pardeep**  
B.Tech Computer Science & Engineering  

---

## 📜 License

This project is licensed under the MIT License.

---

## ⭐ Contribution

Contributions are welcome!

1. Fork the repository
2. Create a new branch
3. Commit changes
4. Submit a pull request

---

## 💡 Why This Project is Important

KodraX demonstrates:

- Real-time systems design
- Distributed architecture
- Full-stack MERN expertise
- Scalable backend engineering

It serves as a **portfolio-grade project for software engineering interviews**.
