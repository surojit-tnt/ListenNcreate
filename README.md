# Full-Stack Music Player Platform

A full-stack music streaming platform where artists can upload and manage music, while users can listen to tracks and create playlists.

## Features

- JWT-based user authentication.
- Role-Based Access Control (RBAC) with two roles: Artist and User.
- Artists can upload music and create albums.
- Users can browse and listen to music.
- Users can create playlists.
- Protected API routes using authentication middleware.
- Music file uploads using Multer.

## Tech Stack

- Frontend: React.js
- Backend: Node.js, Express.js
- Database: MongoDB
- Authentication: JWT
- Authorization: RBAC
- File Upload: Multer

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | User login |
| POST | /api/music/upload | Upload music |
| POST | /api/music/album | Create album |
| GET | /api/music/ | Get all music |
| GET | /api/music/album | Get all albums |

## Role Permissions

### Artist
- Upload music.
- Create albums.
- Manage uploaded content.

### User
- Listen to music.
- Browse available music.
- Create playlists.

## Installation

```bash
git clone <YOUR_REPOSITORY_URL>
cd <YOUR_PROJECT_DIRECTORY>
npm install
npm start
```

Configure your MongoDB connection and JWT secret using environment variables before starting the application.

## Author

Surojit Tanti
