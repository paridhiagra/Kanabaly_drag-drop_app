# 📌 Kanbanly — Full Stack Kanban Board App

![Maintained](https://img.shields.io/badge/Maintained-yes-brightgreen) ![Frontend](https://img.shields.io/badge/Frontend-React-blue) ![Backend](https://img.shields.io/badge/Backend-Node.js-green) ![Database](https://img.shields.io/badge/Database-MongoDB-success)

## 🌟 Overview

Kanbanly is a modern full-stack productivity app that helps you organize your work and life using boards, lists, and cards — just like Trello. Users can create their own boards, add lists to structure their workflow, and add cards to track individual tasks, all protected behind a secure login system.

## ✨ Key Features

### ⚛️ Frontend Features (User Experience)
- 🔐 **Secure Authentication** — Simple and safe login/signup system for every user.
- 🗂️ **Multiple Boards** — Create as many boards as you need, one for each project or goal.
- 📋 **Custom Lists** — Add lists like "To Do", "In Progress", or "Done" to any board.
- 🗃️ **Easy Card Management** — Add or delete cards inside any list in one click.
- 📱 **Responsive UI** — Works smoothly on desktop, tablet, and mobile screens.

### 🟢 Backend Features (Server & Data)
- ⚡ **Robust REST APIs** — Clean and fast routes connecting the frontend to the database.
- 🍃 **MongoDB Integration** — Safe and scalable storage for users, boards, lists, and cards.
- 🛡️ **Secure Auth Middleware** — Protects routes so only logged-in users can access their own data.

## 🛠️ Tech Stack & Tools

| Frontend | Backend | Database & Tools |
|---|---|---|
| ⚛️ React.js (Vite) | 🟢 Node.js | 🍃 MongoDB |
| 🎨 CSS3 | 🚀 Express.js | 🛠️ VS Code, Git & GitHub |
| 🔗 Axios | 🔑 JWT Auth | |

## ⚙️ How to Setup and Run Locally

Getting this project running on your computer is simple! Just follow the steps below:

### 1️⃣ Download & Open the Project

- 📂 **Download:** Click the green **`< > Code`** button above, then **Download ZIP** and extract it.
- 💻 **Open:** Open the extracted folder in VS Code.
- 🖥️ **Terminal:** Open a new terminal inside VS Code (`Ctrl + ~`).

### 2️⃣ Start the Backend Server (Node.js)

In the terminal, go into the backend folder, install the packages, and start the server:

```bash
cd backend
npm install
npm run dev
```

Create a `.env` file inside the `backend` folder with the following values:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
```

### 3️⃣ Start the Frontend (React)

Open a **new terminal**, then go into the frontend folder, install the packages, and run the app:

```bash
cd frontend
npm install
npm run dev
```

The app will now be running at `http://localhost:5173` 🎉

## 📸 Screens

| Login | My Boards | Board View |
|---|---|---|
| Secure login for every user | Create and manage your boards | Organize tasks using lists and cards |

## 🗺️ What's Next

- [ ] Drag-and-drop card reordering
- [ ] Due dates for cards
- [ ] Card labels / color tags
- [ ] Board sharing with other users

## 👤 Author

**Paridhi Agrawal**
- LinkedIn: [www.linkedin.com/in/paridhi-agrawal-313932325](https://linkedin.com/in/your-linkedin)
