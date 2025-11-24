# 🍺 Reviews on Tap

A full-stack web app to browse, review, and add root beer drinks with ratings and photos.

**Frontend:** React + TypeScript + Vite  
**Backend:** Node.js + Express + Sequelize + SQLite

## ✨ Features

- Pagination, search by name, sorting (Latest · Highest Rated · A–Z), minimum rating filter
- Drink detail page with description, average rating, review count & image gallery
- Add new drinks
- Submit reviews with 1–5 stars, text, and optional image upload
- Light / Dark theme toggle (saved in localStorage)
- Fully responsive design

## 🗂 Project Structure
reviews-on-tap/
├── backend/     # Node.js + Express + Sequelize + SQLite API
└── frontend/    # React + Vite + TypeScript SPA


## 🚀 How to Run

### Backend (API)
```bash
cd backend
npm install
npm start


→ API: http://localhost:4000/api
→ Swagger docs: http://localhost:4000/api-docs

### Frontend (React App)

→ App: http://localhost:5173
(Vite proxies all /api/* requests to the backend automatically)

## 🖥️ Pages

Home — Grid of drinks + search + sort + filter
Drink Detail — Full info, gallery, reviews list, add review form
Add New Drink — Simple form to create a new root beer
Theme Toggle — Top-right corner, persists across visits

### 🛠 Tech Stack
## Frontend

React 18 + TypeScript
Vite
React Router v6
Axios
Custom CSS

## Backend

Node.js + Express
Sequelize ORM
SQLite database
Multer (image uploads)
Swagger/OpenAPI docs