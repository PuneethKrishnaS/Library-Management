

# 📚 Library Management System

A full-stack Library Management System built with **Node.js**, **Express**, and **React.js**.  
This project allows users to manage books, track borrowed items, and handle library operations efficiently.

---

## 🚀 Features

- User authentication and authorization  
- Add, edit, and delete books  
- Borrow and return management  
- Search and filter functionality  
- Modern responsive UI built with React  
- RESTful API with Express.js backend  

---

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS (optional if used)

### Backend
- Node.js
- Express.js
- MongoDB / MySQL (specify your DB)

---

## ⚙️ Installation and Setup

### 1️⃣ Clone the repository

```bash
git clone https://github.com/PuneethKrishnaS/Library-Management.git
cd library-management
````


### 2️⃣ Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend will start at **[http://localhost:5173](http://localhost:5173)** (or as configured in Vite).

---

### 3️⃣ Setup Backend

```bash
cd ../backend
npm install
npm run dev
```

Backend will start at **[http://localhost:5000](http://localhost:5000)** (or your configured port).

---

## 🧩 Environment Variables

Create a `.env` file inside the `backend` directory and add:

```env
MONGO_URI=your mongoDB url 
JWT_SECRET=supersecretkey
PORT=5000
```

