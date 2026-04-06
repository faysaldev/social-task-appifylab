# Social Media Platform — Backend API

A full-featured social media REST API built with **Node.js**, **Express 5**, **TypeScript**, **MongoDB/Mongoose**, and **Socket.IO** for real-time notifications.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Authentication](#authentication)
- [API Response Format](#api-response-format)
- [Error Response Format](#error-response-format)
- [API Endpoints](#api-endpoints)
  - [Auth](#1-auth)
  - [Users / Profile](#2-users--profile)
  - [Posts](#3-posts)
  - [Reactions](#4-reactions)
  - [Comments & Replies](#5-comments--replies)
  - [Saved Posts](#6-saved-posts)
  - [Friends](#7-friends)
  - [Notifications](#8-notifications)
  - [Stories](#9-stories)
- [Socket.IO Events](#socketio-events)
- [Status Codes](#status-codes)

---

## Tech Stack

| Technology | Purpose                 |
| ---------- | ----------------------- |
| Node.js    | Runtime                 |
| Express 5  | HTTP Framework          |
| TypeScript | Type Safety             |
| MongoDB    | Database                |
| Mongoose   | ODM                     |
| JWT        | Authentication          |
| Cloudinary | Image Storage           |
| Socket.IO  | Real-time Notifications |
| Multer     | File Upload Handling    |
| Joi        | Request Validation      |
| bcryptjs   | Password Hashing        |
| Winston    | Logging                 |

---

## Getting Started

### Prerequisites

- Node.js >= 18
- MongoDB (local or Atlas)
- pnpm (recommended) or npm

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd social-task-backends

# Install dependencies
pnpm install

# Create .env file (see Environment Variables section)
cp .env.example .env

# Start development server
pnpm run dev

# Build for production
pnpm run build

# Start production server
pnpm start
```

The server will start at `http://localhost:3000`.

---

## Project Structure

```
src/
├── config/
│   ├── cloudinary.ts       # Cloudinary upload/delete helpers
│   ├── db.ts               # MongoDB connection
│   ├── ENV.ts              # Environment variable exports
│   └── socketio.ts         # Socket.IO setup & helpers
├── domains/
│   ├── Auth/               # Registration, Login, Logout
│   ├── User/               # Profile management
│   ├── Post/               # Posts & feed
│   ├── Reaction/           # Reactions (👍❤️🤗😂😡)
│   ├── Comment/            # Comments & replies
│   ├── Save/               # Bookmark posts
│   ├── Friend/             # Friend requests & management
│   ├── Notification/       # Event notifications
│   └── Story/              # 24-hour stories
├── lib/
│   ├── errorsHandle.ts     # Error handler utility
│   ├── logger.ts           # Winston logger
│   └── response.ts         # Standardized response formatter
├── middlewares/
│   ├── auth.middleware.ts   # JWT authentication guard
│   ├── fileUpload.middleware.ts  # Multer file upload
│   └── validation.middleware.ts  # Joi validation
├── types/
│   ├── protected-request.d.ts
│   └── types.ts
├── routes/
│   └── index.ts            # Central route registry
├── server.ts               # Express app configuration
└── index.ts                # Entry point
```

---

## Environment Variables

Create a `.env` file in the root directory:

```env
# Server
PORT=3000

# Database
DATABASE_URL=mongodb://localhost:27017/social-task

# JWT
JWT_SECRET=your-jwt-secret-key
JWT_EXPIRE_TIME=2592000000
JWT_REFRESH_SECRET=your-refresh-secret-key

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Front-end URL
FRONT_END_URL=http://localhost:3000
```

---

## Authentication

All protected endpoints require a **Bearer token** in the `Authorization` header:

```
Authorization: Bearer <access_token>
```

Tokens are obtained from the `/api/v1/auth/login` endpoint.

---

## API Response Format

All successful responses follow this structure:

```json
{
  "code": 200,
  "status": "OK",
  "message": "Description of the result",
  "data": { ... }
}
```

---

## Error Response Format

```json
{
  "error": "Description of the error"
}
```

---

## API Endpoints

**Base URL:** `http://localhost:3000/api/v1`

---

### 1. Auth

#### `POST /auth/register`

Register a new user account.

**Body:**

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** `201 Created`

```json
{
  "code": 201,
  "status": "OK",
  "message": "User registered successfully",
  "data": {
    "_id": "664abc...",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "bio": "",
    "profilePicture": "",
    "coverPicture": "",
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
}
```

**Validation Rules:**

- `firstName`: min 2, max 50 characters, required
- `lastName`: min 2, max 50 characters, required
- `email`: valid email format, required, must be unique
- `password`: min 8 characters, must contain at least one letter and one number

---

#### `POST /auth/login`

Login and receive JWT tokens.

**Body:**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "664abc...",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "profilePicture": ""
    },
    "accessToken": "eyJhbGciOiJI...",
    "refreshToken": "eyJhbGciOiJI..."
  }
}
```

---

#### `POST /auth/logout`

Logout the current user.

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Logged out successfully",
  "data": {
    "message": "User logged out successfully"
  }
}
```

---

### 2. Users / Profile

> All endpoints require **authentication**.

#### `GET /users/profile`

Get the current authenticated user's full profile.

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Profile fetched successfully",
  "data": {
    "_id": "664abc...",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "bio": "Software developer",
    "workAt": "Google",
    "position": "Senior Engineer",
    "currentCity": "San Francisco",
    "hometown": "New York",
    "relationshipStatus": "single",
    "profilePicture": "https://res.cloudinary.com/...",
    "coverPicture": "https://res.cloudinary.com/...",
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
}
```

---

#### `GET /users/:userId`

Get any user's profile by their ID.

**Response:** `200 OK` — Same structure as above.

---

#### `GET /users/all`

Get a list of all users (excluding current user). Returns up to 50 users.

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Users fetched successfully",
  "data": [
    {
      "_id": "664abc...",
      "firstName": "Jane",
      "lastName": "Smith",
      "email": "jane@example.com",
      "profilePicture": ""
    }
  ]
}
```

---

#### `GET /users/search?q=john`

Search users by first name, last name, or email.

**Query Parameters:**

- `q` (required): search query string

**Response:** `200 OK` — Returns array of matching users (max 20).

---

#### `PATCH /users/profile`

Update the current user's profile.

**Body** (all optional):

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "bio": "Full-stack developer",
  "workAt": "Google",
  "position": "Senior Engineer",
  "currentCity": "San Francisco",
  "hometown": "New York",
  "relationshipStatus": "single"
}
```

**Allowed `relationshipStatus` values:** `""`, `"single"`, `"in_a_relationship"`, `"engaged"`, `"married"`, `"divorced"`, `"widowed"`, `"complicated"`

**Response:** `200 OK` — Returns updated profile.

---

#### `PATCH /users/profile-picture`

Upload/update profile picture.

**Body:** `multipart/form-data`

- `image` (required): Image file (jpeg, jpg, png, gif, webp — max 10MB)

**Response:** `200 OK` — Returns updated profile.

---

#### `PATCH /users/cover-picture`

Upload/update cover picture.

**Body:** `multipart/form-data`

- `image` (required): Image file (jpeg, jpg, png, gif, webp — max 10MB)

**Response:** `200 OK` — Returns updated profile.

---

### 3. Posts

> All endpoints require **authentication**.

#### `GET /posts/feed?page=1&limit=20`

Get the feed — all public posts + current user's private posts, sorted newest first.

**Query Parameters:**

- `page` (optional, default: 1)
- `limit` (optional, default: 20)

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Feed fetched successfully",
  "data": {
    "posts": [
      {
        "_id": "664def...",
        "author": {
          "_id": "664abc...",
          "firstName": "John",
          "lastName": "Doe",
          "profilePicture": "https://..."
        },
        "text": "Hello world!",
        "image": "https://res.cloudinary.com/...",
        "visibility": "public",
        "sharedFrom": null,
        "reactionsCount": 5,
        "commentsCount": 3,
        "sharesCount": 1,
        "userReaction": "love",
        "isSaved": false,
        "createdAt": "2025-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

**Note:** Each post includes `userReaction` (the current user's reaction type or `null`) and `isSaved` (boolean).

---

#### `GET /posts/:postId`

Get a single post with full details.

**Response:** `200 OK` — Returns post object with `userReaction` and `isSaved`.

---

#### `GET /posts/user/:userId?page=1&limit=20`

Get a specific user's posts. Shows private posts only if viewing own profile.

**Response:** `200 OK` — Same structure as feed.

---

#### `POST /posts/`

Create a new post with text and/or image.

**Body:** `multipart/form-data`

- `text` (optional): Post text content (max 5000 chars)
- `image` (optional): Image file (max 10MB)
- `visibility` (optional, default: `"public"`): `"public"` or `"private"`

> At least one of `text` or `image` is required.

**Response:** `201 Created`

```json
{
  "code": 201,
  "status": "OK",
  "message": "Post created successfully",
  "data": {
    "_id": "664def...",
    "author": {
      "_id": "664abc...",
      "firstName": "John",
      "lastName": "Doe",
      "profilePicture": "https://..."
    },
    "text": "My first post!",
    "image": "https://res.cloudinary.com/...",
    "visibility": "public",
    "reactionsCount": 0,
    "commentsCount": 0,
    "sharesCount": 0,
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
}
```

---

#### `POST /posts/:postId/share`

Share (repost) a public post to your own feed.

**Body** (optional):

```json
{
  "text": "Check this out!"
}
```

**Response:** `201 Created` — Returns the new shared post with `sharedFrom` containing the original post.

---

#### `PATCH /posts/:postId/visibility`

Toggle a post between public and private. Only the author can do this.

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Post is now private",
  "data": { ... }
}
```

---

#### `DELETE /posts/:postId`

Delete a post. Only the author can delete. Removes all associated reactions and saves.

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Post deleted successfully",
  "data": {
    "message": "Post deleted successfully"
  }
}
```

---

### 4. Reactions

> All endpoints require **authentication**.

Supported reaction types: `thumbs_up`, `love`, `care`, `haha`, `angry`

#### `POST /reactions/`

Toggle a reaction on a post or comment. If the same reaction exists, it removes it. If a different reaction exists, it updates it.

**Body:**

```json
{
  "targetType": "post",
  "targetId": "664def...",
  "type": "love"
}
```

**`targetType` values:** `"post"` or `"comment"`

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Reaction added",
  "data": {
    "action": "added",
    "reaction": {
      "_id": "664ghi...",
      "user": "664abc...",
      "targetType": "post",
      "targetId": "664def...",
      "type": "love"
    }
  }
}
```

**Possible `action` values:** `"added"`, `"updated"`, `"removed"`

---

#### `GET /reactions/:targetType/:targetId?page=1&limit=20`

Get the list of reactions on a post or comment with summary breakdown.

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Reactions fetched successfully",
  "data": {
    "reactions": [
      {
        "_id": "664ghi...",
        "user": {
          "_id": "664abc...",
          "firstName": "John",
          "lastName": "Doe",
          "profilePicture": "https://..."
        },
        "type": "love",
        "createdAt": "2025-01-01T00:00:00.000Z"
      }
    ],
    "summary": {
      "love": 3,
      "thumbs_up": 2,
      "haha": 1
    },
    "pagination": { ... }
  }
}
```

---

### 5. Comments & Replies

> All endpoints require **authentication**.

#### `GET /comments/post/:postId?page=1&limit=20`

Get top-level comments on a post (newest first).

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Comments fetched successfully",
  "data": {
    "comments": [
      {
        "_id": "664jkl...",
        "author": {
          "_id": "664abc...",
          "firstName": "John",
          "lastName": "Doe",
          "profilePicture": "https://..."
        },
        "post": "664def...",
        "parentComment": null,
        "text": "Great post!",
        "reactionsCount": 2,
        "repliesCount": 3,
        "createdAt": "2025-01-01T00:00:00.000Z"
      }
    ],
    "pagination": { ... }
  }
}
```

---

#### `GET /comments/:commentId/replies?page=1&limit=20`

Get replies to a specific comment (oldest first).

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Replies fetched successfully",
  "data": {
    "replies": [
      {
        "_id": "664mno...",
        "author": { ... },
        "post": "664def...",
        "parentComment": "664jkl...",
        "text": "I agree!",
        "reactionsCount": 0,
        "repliesCount": 0,
        "createdAt": "2025-01-01T00:00:00.000Z"
      }
    ],
    "pagination": { ... }
  }
}
```

---

#### `POST /comments/post/:postId`

Add a top-level comment to a post.

**Body:**

```json
{
  "text": "Great post!"
}
```

**Response:** `201 Created` — Returns the created comment.

---

#### `POST /comments/post/:postId/reply/:commentId`

Reply to a specific comment.

**Body:**

```json
{
  "text": "I agree!"
}
```

**Response:** `201 Created` — Returns the created reply.

---

#### `DELETE /comments/:commentId`

Delete a comment or reply. Only the author can delete. Deleting a top-level comment also removes all its replies.

**Response:** `200 OK`

---

### 6. Saved Posts

> All endpoints require **authentication**.

#### `GET /saved?page=1&limit=20`

Get all saved/bookmarked posts for the current user.

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Saved posts fetched successfully",
  "data": {
    "savedPosts": [ ... ],
    "pagination": { ... }
  }
}
```

---

#### `POST /saved/:postId`

Toggle save/unsave a post (bookmark).

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Post saved",
  "data": {
    "action": "saved",
    "saved": true
  }
}
```

---

### 7. Friends

> All endpoints require **authentication**.

#### `GET /friends?page=1&limit=20`

Get the current user's friends list.

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Friends fetched successfully",
  "data": {
    "friends": [
      {
        "friendshipId": "664pqr...",
        "user": {
          "_id": "664xyz...",
          "firstName": "Jane",
          "lastName": "Smith",
          "profilePicture": "https://..."
        },
        "since": "2025-01-01T00:00:00.000Z"
      }
    ],
    "pagination": { ... }
  }
}
```

---

#### `GET /friends/pending?page=1&limit=20`

Get pending friend requests received by the current user.

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Pending requests fetched successfully",
  "data": {
    "requests": [
      {
        "_id": "664pqr...",
        "requester": {
          "_id": "664xyz...",
          "firstName": "Jane",
          "lastName": "Smith",
          "profilePicture": "https://..."
        },
        "status": "pending",
        "createdAt": "2025-01-01T00:00:00.000Z"
      }
    ],
    "pagination": { ... }
  }
}
```

---

#### `GET /friends/sent?page=1&limit=20`

Get friend requests sent by the current user.

**Response:** `200 OK` — Same structure as pending, but with `recipient` populated.

---

#### `GET /friends/status/:userId`

Check friendship status with a specific user.

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Friendship status fetched",
  "data": {
    "status": "accepted",
    "friendshipId": "664pqr...",
    "direction": "sent"
  }
}
```

**Possible `status` values:** `"none"`, `"pending"`, `"accepted"`, `"rejected"`
**`direction` values:** `"sent"` or `"received"` (only when status is not `"none"`)

---

#### `POST /friends/request/:userId`

Send a friend request to a user.

**Response:** `201 Created`

---

#### `PATCH /friends/accept/:requestId`

Accept a pending friend request. Only the recipient can accept.

**Response:** `200 OK`

---

#### `PATCH /friends/reject/:requestId`

Reject a pending friend request. Only the recipient can reject.

**Response:** `200 OK`

---

#### `DELETE /friends/:friendshipId`

Unfriend — remove an existing friendship. Either party can unfriend.

**Response:** `200 OK`

---

### 8. Notifications

> All endpoints require **authentication**.

Notifications are automatically created for these events:

- Someone reacts to your post or comment
- Someone comments on your post
- Someone replies to your comment
- Someone sends you a friend request
- Someone accepts your friend request
- Someone shares your post

#### `GET /notifications?page=1&limit=20`

Get all notifications for the current user (newest first), with unread count.

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Notifications fetched successfully",
  "data": {
    "notifications": [
      {
        "_id": "664stu...",
        "recipient": "664abc...",
        "sender": {
          "_id": "664xyz...",
          "firstName": "Jane",
          "lastName": "Smith",
          "profilePicture": "https://..."
        },
        "type": "reaction",
        "referenceId": "664def...",
        "referenceModel": "Post",
        "message": "reacted with love on your post",
        "isRead": false,
        "createdAt": "2025-01-01T00:00:00.000Z"
      }
    ],
    "unreadCount": 5,
    "pagination": { ... }
  }
}
```

**Notification `type` values:** `"reaction"`, `"comment"`, `"reply"`, `"friend_request"`, `"friend_accept"`, `"share"`, `"story"`

---

#### `GET /notifications/unread-count`

Get the count of unread notifications.

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Unread count fetched",
  "data": {
    "unreadCount": 5
  }
}
```

---

#### `PATCH /notifications/:notificationId/read`

Mark a single notification as read.

**Response:** `200 OK`

---

#### `PATCH /notifications/read-all`

Mark all notifications as read.

**Response:** `200 OK`

---

#### `DELETE /notifications/:notificationId`

Delete a notification.

**Response:** `200 OK`

---

### 9. Stories

> All endpoints require **authentication**.

Stories are image-only posts that automatically expire after **24 hours** (MongoDB TTL index).

#### `GET /stories/feed`

Get stories feed — current user's stories + friends' stories, grouped by author. Own stories appear first, then unviewed stories, then viewed.

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Stories feed fetched successfully",
  "data": [
    {
      "author": {
        "_id": "664abc...",
        "firstName": "John",
        "lastName": "Doe",
        "profilePicture": "https://..."
      },
      "stories": [
        {
          "_id": "664vwx...",
          "image": "https://res.cloudinary.com/...",
          "viewersCount": 12,
          "viewed": false,
          "expiresAt": "2025-01-02T00:00:00.000Z",
          "createdAt": "2025-01-01T00:00:00.000Z"
        }
      ],
      "hasUnviewed": true
    }
  ]
}
```

---

#### `GET /stories/me`

Get the current user's active (non-expired) stories.

**Response:** `200 OK` — Returns array of story objects.

---

#### `GET /stories/:storyId/viewers`

Get the list of users who have viewed a story. Only the author can access this.

**Response:** `200 OK`

```json
{
  "code": 200,
  "status": "OK",
  "message": "Story viewers fetched",
  "data": {
    "viewers": [
      {
        "_id": "664xyz...",
        "firstName": "Jane",
        "lastName": "Smith",
        "profilePicture": "https://..."
      }
    ],
    "viewersCount": 12
  }
}
```

---

#### `POST /stories/`

Create a new story (image upload).

**Body:** `multipart/form-data`

- `image` (required): Image file (jpeg, jpg, png, gif, webp — max 10MB)

**Response:** `201 Created`

---

#### `POST /stories/:storyId/view`

Mark a story as viewed by the current user.

**Response:** `200 OK`

---

#### `DELETE /stories/:storyId`

Delete a story. Only the author can delete.

**Response:** `200 OK`

---

## Socket.IO Events

Connect to the Socket.IO server at `ws://localhost:3000`.

### Client → Server Events

| Event  | Payload  | Description                   |
| ------ | -------- | ----------------------------- |
| `join` | `userId` | Join user's notification room |

### Server → Client Events

| Event          | Payload             | Description            |
| -------------- | ------------------- | ---------------------- |
| `notification` | Notification object | Real-time notification |

### Example Usage (Client)

```javascript
import { io } from "socket.io-client";

const socket = io("http://localhost:3000");

// Join with user ID after login
socket.emit("join", userId);

// Listen for real-time notifications
socket.on("notification", (data) => {
  console.log("New notification:", data);
});
```

---

## Status Codes

| Code | Meaning                                     |
| ---- | ------------------------------------------- |
| 200  | OK — Request successful                     |
| 201  | Created — Resource created                  |
| 400  | Bad Request — Validation error or bad input |
| 401  | Unauthorized — Missing or invalid token     |
| 404  | Not Found — Resource not found              |
| 500  | Internal Server Error                       |

---

## Complete Route Summary

| Method   | Endpoint                                         | Description             |
| -------- | ------------------------------------------------ | ----------------------- |
| `POST`   | `/api/v1/auth/register`                          | Register                |
| `POST`   | `/api/v1/auth/login`                             | Login                   |
| `POST`   | `/api/v1/auth/logout`                            | Logout                  |
| `GET`    | `/api/v1/users/profile`                          | Get own profile         |
| `GET`    | `/api/v1/users/all`                              | Get all users           |
| `GET`    | `/api/v1/users/search?q=`                        | Search users            |
| `GET`    | `/api/v1/users/:userId`                          | Get user by ID          |
| `PATCH`  | `/api/v1/users/profile`                          | Update profile          |
| `PATCH`  | `/api/v1/users/profile-picture`                  | Upload profile picture  |
| `PATCH`  | `/api/v1/users/cover-picture`                    | Upload cover picture    |
| `GET`    | `/api/v1/posts/feed`                             | Get feed                |
| `GET`    | `/api/v1/posts/:postId`                          | Get single post         |
| `GET`    | `/api/v1/posts/user/:userId`                     | Get user's posts        |
| `POST`   | `/api/v1/posts/`                                 | Create post             |
| `POST`   | `/api/v1/posts/:postId/share`                    | Share a post            |
| `PATCH`  | `/api/v1/posts/:postId/visibility`               | Toggle visibility       |
| `DELETE` | `/api/v1/posts/:postId`                          | Delete post             |
| `POST`   | `/api/v1/reactions/`                             | Toggle reaction         |
| `GET`    | `/api/v1/reactions/:targetType/:targetId`        | Get reactions list      |
| `GET`    | `/api/v1/comments/post/:postId`                  | Get comments on post    |
| `GET`    | `/api/v1/comments/:commentId/replies`            | Get replies to comment  |
| `POST`   | `/api/v1/comments/post/:postId`                  | Add comment             |
| `POST`   | `/api/v1/comments/post/:postId/reply/:commentId` | Reply to comment        |
| `DELETE` | `/api/v1/comments/:commentId`                    | Delete comment          |
| `GET`    | `/api/v1/saved`                                  | Get saved posts         |
| `POST`   | `/api/v1/saved/:postId`                          | Toggle save post        |
| `GET`    | `/api/v1/friends`                                | Get friends list        |
| `GET`    | `/api/v1/friends/pending`                        | Get pending requests    |
| `GET`    | `/api/v1/friends/sent`                           | Get sent requests       |
| `GET`    | `/api/v1/friends/status/:userId`                 | Check friendship status |
| `POST`   | `/api/v1/friends/request/:userId`                | Send friend request     |
| `PATCH`  | `/api/v1/friends/accept/:requestId`              | Accept request          |
| `PATCH`  | `/api/v1/friends/reject/:requestId`              | Reject request          |
| `DELETE` | `/api/v1/friends/:friendshipId`                  | Unfriend                |
| `GET`    | `/api/v1/notifications`                          | Get notifications       |
| `GET`    | `/api/v1/notifications/unread-count`             | Get unread count        |
| `PATCH`  | `/api/v1/notifications/:id/read`                 | Mark as read            |
| `PATCH`  | `/api/v1/notifications/read-all`                 | Mark all as read        |
| `DELETE` | `/api/v1/notifications/:id`                      | Delete notification     |
| `GET`    | `/api/v1/stories/feed`                           | Get stories feed        |
| `GET`    | `/api/v1/stories/me`                             | Get own stories         |
| `GET`    | `/api/v1/stories/:storyId/viewers`               | Get story viewers       |
| `POST`   | `/api/v1/stories/`                               | Create story            |
| `POST`   | `/api/v1/stories/:storyId/view`                  | View a story            |
| `DELETE` | `/api/v1/stories/:storyId`                       | Delete story            |

---

## License

ISC © Faysal Mridha
