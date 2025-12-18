# Full Stack Chat Application (Django + React)

A simple 1-to-1 chat application using Django REST Framework and React.

## Features
- JWT Authentication (Login/Register)
- List users
- Real-time-ish messaging (Instant UI update on send)
- 1-to-1 secure chat rooms
- Premium Dark/Glassmorphism UI

## Setup & Run

### Backend
1. Navigate to `backend` folder.
2. Install dependencies:
   ```bash
   pip install django djangorestframework django-cors-headers djangorestframework-simplejwt
   ```
3. Run migrations:
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```
4. Start server:
   ```bash
   python manage.py runserver
   ```
   Server runs at `http://127.0.0.1:8000/`.

### Frontend
1. Navigate to `frontend` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
4. Open the link provided (usually `http://localhost:5173/`).

## Project Structure
- `backend/`: Django Project
  - `chat/`: Main App (Models, Views, Serializers)
  - `backend/`: Settings & URLs
- `frontend/`: React App (Vite)
  - `src/pages/`: Login, Register, Dashboard
  - `src/api.js`: Axios setup with JWT interceptors
  - `src/index.css`: Global styles
