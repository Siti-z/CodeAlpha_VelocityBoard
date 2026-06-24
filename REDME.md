# Project Management Tool (Trello Clone)

## Prerequisites
- Node.js (v16+)
- MongoDB Atlas account (or local MongoDB server)

## Setup Instructions

### 1. Database Setup
1. Create a MongoDB database.
2. Get your connection string (`mongodb+srv://...`).

### 2. Backend Setup
1. `cd backend`
2. `npm install`
3. Create a `.env` file in the `/backend` directory:
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_super_secret_key_123
   PORT=5000
4. `npm run dev` (assuming you added a nodemon script to package.json)

### 3. Frontend Setup
1. `cd frontend`
2. `npm install`
3. Create a `.env` file in the `/frontend` directory:
   VITE_API_URL=http://localhost:5000/api
4. `npm run dev`

## Core Technologies
- React.js & Vite
- @hello-pangea/dnd (Drag and drop)
- Node.js, Express, MongoDB (Mongoose)
- Socket.io (Real-time events)