# 3W Social — mini social post app

A small social feed, inspired by the Social page of the TaskPlanet app.
Built for the 3W Full Stack Internship assignment.

## Features

- Sign up and log in with email and password
- Create a post with text, an image, or both
- Public feed of everyone's posts with like and comment counts
- Like / unlike and comment on any post; the screen updates instantly
- Usernames of everyone who liked or commented are saved
- Infinite scroll with cursor pagination
- "All Posts", "Most Liked", "Most Commented" and "My Posts" views
- Responsive, mobile-first layout with a bottom navigation bar

## Tech

| Part     | Tools                                |
| -------- | ------------------------------------ |
| Frontend | React, Vite, Material UI             |
| Backend  | Node.js, Express                     |
| Database | MongoDB (Mongoose), two collections: `users` and `posts` |

## Run it on your computer

You need Node.js 20 or newer.

**Backend**

```bash
cd backend
npm install
cp .env.example .env   # then fill in MONGODB_URI and JWT_SECRET
npm run dev
```

No MongoDB at hand? `npm run dev:memory` starts a temporary database instead
(data is lost on stop; the first run downloads a MongoDB binary).

**Frontend** (in a second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

**Tests**

```bash
cd backend
npm test
```

## API

All post routes except the image need the header `Authorization: Bearer <token>`.

| Method | Route | Purpose |
| ------ | ----- | ------- |
| POST | `/api/auth/signup` | `{ username, email, password }` |
| POST | `/api/auth/login` | `{ email, password }` |
| GET | `/api/auth/me` | Current user |
| GET | `/api/posts?sort=latest\|liked\|commented&mine=true&cursor=` | One page of the feed |
| POST | `/api/posts` | Multipart form: `text` and/or `image` (max 2 MB) |
| GET | `/api/posts/:id/image` | The post's image |
| PUT / DELETE | `/api/posts/:id/like` | Like / unlike |
| GET / POST | `/api/posts/:id/comments` | List / add comments |

## Design notes

- Likes and comments are embedded in the post document, so only two
  collections are needed. Like counts are updated atomically, so a double
  click cannot count twice.
- Images are resized in the browser and stored in MongoDB, because the free
  Render disk is erased on every restart.
- Passwords are hashed with bcrypt; sessions use signed JSON Web Tokens.

## Deployment

- **Database:** MongoDB Atlas.
- **Backend (Render):** root directory `backend`, build `npm install`, start
  `npm start`. Set `MONGODB_URI`, `JWT_SECRET` and `CLIENT_ORIGIN`.
- **Frontend (Vercel):** root directory `frontend`, set `VITE_API_URL` to the
  Render address.
