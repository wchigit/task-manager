# Task Manager

Full-stack task management application with an Express + Prisma backend and a React + Vite frontend.

## Stack

- Backend: Node.js, Express, TypeScript, Prisma ORM
- Frontend: React, Vite, TypeScript
- Database: PostgreSQL via Docker Compose

## Project Structure

```text
task-manager/
├── docker-compose.yml
├── .env.example
├── backend/
└── frontend/
```

## Setup

1. Copy `.env.example` to `backend/.env` or create `backend/.env` with the same `DATABASE_URL`.
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   npx prisma generate
   ```
3. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```
4. Apply Prisma migrations or push the schema after your PostgreSQL container is running.
5. Seed sample data:
   ```bash
   cd backend
   npm run seed
   ```
6. Start the apps in separate terminals:
   ```bash
   cd backend
   npm run dev
   ```
   ```bash
   cd frontend
   npm run dev
   ```

## Available Pages

- `/` — project list and project creation
- `/projects/:projectId` — project details and task creation
- `/tasks/:taskId` — task details and comments

## API Routes

- `GET/POST /api/users`
- `GET/PUT/DELETE /api/users/:id`
- `GET/POST /api/projects`
- `GET/PUT/DELETE /api/projects/:id`
- `GET/POST /api/tasks`
- `GET/PUT/DELETE /api/tasks/:id`
- `GET/POST /api/tasks/:id/comments`
- `PUT/DELETE /api/tasks/:id/comments/:commentId`
