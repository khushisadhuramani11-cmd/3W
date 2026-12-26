# 3W Mini Social Post Application

A mobile-first full-stack social posting application created for the 3W Full Stack Internship Assignment.

## Features

- Signup and login with validated inputs and bcrypt password hashing
- Public feed with latest, following, most-liked, and most-commented sorting
- Text-only, image-only, and combined posts
- Cloudinary image uploads with Multer memory storage
- Real likes and embedded comments
- Follow and unfollow relationships stored atomically on User documents
- Responsive user profiles with bio, avatar, cover image, follower lists, and activity tabs
- Optimistic like, comment, and follow interactions
- Cursor-based pagination
- Mobile comment drawer and responsive desktop dialogs
- Dark and light themes with persisted preference
- JWT authentication restoration after refresh
- Helmet, CORS, rate limiting, validation, and centralized errors

## Technology

- Frontend: React, Vite, JavaScript, MUI, custom CSS, React Router, Axios, TanStack Query
- Backend: Node.js, Express, Mongoose, JWT, bcrypt, Multer, Cloudinary
- Database: MongoDB Atlas
- Deployment: Vercel, Render

## Two-Collection Requirement

The application defines exactly two Mongoose application models: `User` and `Post`. Likes and comments are embedded arrays inside the `Post` document. Follow relationships are ObjectIds stored in the `following` array on `User`. There are no likes, comments, followers, or session collections. Mongoose creates only the `users` and `posts` application collections.

## Database Schema

### users

- `_id`, `username`, `email`, `passwordHash`, `following`, `bio`, `avatarUrl`, `coverImageUrl`, `createdAt`, `updatedAt`
- Unique indexes on normalized email and username
- `following` is an array of referenced User ObjectIds
- Password hashes and email addresses are not exposed in public API responses

### posts

- `_id`, `authorId`, `username`, `text`, `imageUrl`, `imagePublicId`, `likes`, `comments`, `likesCount`, `commentsCount`, `createdAt`, `updatedAt`
- Embedded likes contain `userId`, `username`, and `createdAt`
- Embedded comments contain `_id`, `userId`, `username`, `text`, and `createdAt`

## API

| Method | Endpoint | Auth |
|---|---|---|
| POST | `/api/auth/signup` | No |
| POST | `/api/auth/login` | No |
| GET | `/api/auth/me` | Yes |
| GET | `/api/posts` | Optional |
| POST | `/api/posts` | Yes |
| GET | `/api/posts/:id` | No |
| PUT | `/api/posts/:id/like` | Yes |
| DELETE | `/api/posts/:id/like` | Yes |
| GET | `/api/posts/:id/likes` | No |
| GET | `/api/posts/:id/comments` | No |
| POST | `/api/posts/:id/comments` | Yes |
| GET | `/api/health` | No |
| PUT | `/api/users/:id/follow` | Yes |
| DELETE | `/api/users/:id/follow` | Yes |
| GET | `/api/users/:id/followers` | No |
| GET | `/api/users/:id/following` | No |
| GET | `/api/users/:id/profile` | No |
| PUT | `/api/users/:id/profile` | Yes |
| GET | `/api/users/:id/activity/:tab` | No |
| GET | `/api/search/users?q=keyword&limit=10&cursor=...` | No |
| GET | `/api/search/posts?q=keyword&limit=10&cursor=...` | No |

Feed examples:

```text
GET /api/posts?sort=latest&limit=10
GET /api/posts?sort=following&limit=10
GET /api/posts?sort=most-liked&limit=10
GET /api/posts?sort=most-commented&limit=10
GET /api/posts?sort=latest&limit=10&cursor=<cursor>
```

Successful responses use `{ "success": true, "message": "...", "data": {} }`. Errors use `{ "success": false, "message": "..." }`.

## Local Setup

### 1. Install

```powershell
cd 3w-social-app/frontend
npm install
cd ../backend
npm install
```

### 2. MongoDB Atlas

1. Create a free MongoDB Atlas cluster.
2. Create a database user and allow your development IP address.
3. Copy the connection string and replace `<username>`, `<password>`, and database name as needed.

### 3. Cloudinary

Create a Cloudinary account and copy the Cloud Name, API Key, and API Secret from the dashboard.

### 4. Backend environment

Copy `backend/.env.example` to `backend/.env` and configure:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_atlas_uri
JWT_SECRET=a-long-random-secret
JWT_EXPIRES_IN=1d
FRONTEND_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

### 5. Frontend environment

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 6. Run

```powershell
cd backend
npm run dev
```

```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173`.

## Testing

```powershell
cd backend
npm test
```

The integration suite uses MongoDB Memory Server and Supertest for signup/login, duplicate rejection, protected routes, post creation, likes, comments, and cursor pagination.

Frontend production build:

```powershell
cd frontend
npm run build
```

## Deployment

### Backend on Render

1. Push the monorepo to a public GitHub repository.
2. In Render, create a Web Service from the repository.
3. Set the root directory to `backend`.
4. Build command: `npm install`
5. Start command: `npm start`
6. Add all backend environment variables from `.env.example`.
7. Set `FRONTEND_URL` to the Vercel frontend URL.
8. Health check path: `/api/health`.

### Frontend on Vercel

1. Import the same GitHub repository into Vercel.
2. Set the root directory to `frontend`.
3. Framework preset: Vite.
4. Build command: `npm run build`
5. Output directory: `dist`
6. Set `VITE_API_URL` to `https://<render-service>.onrender.com/api`.

The included `vercel.json` rewrites SPA routes to `index.html`.

## Authentication Security Note

Bearer JWTs are stored in `sessionStorage` to restore authentication across a page refresh while avoiding indefinite local-storage persistence. This is safer than a long-lived localStorage token, but XSS protection remains essential. A production-hardening version may use rotating HttpOnly cookies and CSRF protection.

## Live URLs

Live deployment URLs are intentionally omitted until deployment is performed and verified by the project owner.
