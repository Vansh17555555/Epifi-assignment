# Notes App Backend API

A robust, secure, and scalable multi-user notes service backend built with Node.js, Express, and Prisma 7.

## 🚀 Features
- **User Authentication**: Secure registration and login using JWT and bcrypt.
- **Note Management**: Full CRUD operations for personal notes.
- **Sharing**: Share notes with other users via email.
- **Search**: Full-text search across titles and content.
- **Archiving**: Toggle notes as "Archived" to keep your workspace clean (Custom Feature).
- **Pagination**: Optimized `GET /notes` with support for `page` and `limit`.
- **API Documentation**: OpenAPI 3.0 specification available at `/openapi.json`.
- **Modern Stack**: Node.js 20+, Prisma 7, and PostgreSQL.

## 🛠️ Setup Instructions

### 1. Prerequisites
- Node.js (v20 or higher)
- A hosted PostgreSQL database (e.g., Neon, Railway, Supabase)

### 2. Installation
```bash
npm install
```

### 3. Configuration
Create a `.env` file in the root directory (one is already provided as a template) and add your connection strings:
```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET="your_very_secure_secret_key_here"
PORT=3000
```

### 4. Database Migration
Since this project uses Prisma 7, the connection URL is managed in `prisma.config.ts`.
```bash
npx prisma migrate dev --name init
```

### 5. Running the App
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 📖 API Documentation
Once the server is running, you can access the OpenAPI spec at `http://localhost:3000/openapi.json`.

### Core Endpoints:
- `POST /register`: Create a new account.
- `POST /login`: Get an access token.
- `GET /notes`: List your notes (supports `?page=1&limit=10`).
- `POST /notes`: Create a new note.
- `GET /notes/:id`: View a specific note.
- `PUT /notes/:id`: Edit a note.
- `DELETE /notes/:id`: Remove a note.
- `POST /notes/:id/share`: Share with another user (payload: `{"share_with_email": "..."}`).
- `GET /search?q=keyword`: Search across all accessible notes.
- `PATCH /notes/:id/archive`: Archive/unarchive a note.

## 🧪 Extra Features Implemented
1. **Note Archiving**: A "soft-hide" feature that allows users to manage their workspace without permanent deletion.
2. **Full-text Search**: Integrated searching using PostgreSQL's native capabilities.
3. **Pagination**: Implemented on the main notes list for performance and scalability.
4. **Prisma 7 Adapter**: Leverages the latest Prisma architecture for improved database connectivity.

## ☁️ Deployment
This app is ready to be deployed to platforms like **Render**, **Railway**, or **Fly.io**. Ensure you set the `DATABASE_URL` and `JWT_SECRET` environment variables on your hosting provider.
