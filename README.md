# 🚀 Social Media Platform

A modern, full-stack social media application built with a robust **Next.js** frontend and a powerful **Node.js/Express** backend. This platform provides a seamless user experience for connecting, sharing, and interacting in real-time.

---

## 🌟 Project Overviews

This project is a comprehensive social media ecosystem designed for high performance and rich user engagement. From real-time notifications to expiring stories, it covers all the core functionalities of a modern social network.

---

## ✨ Features List

Based on the [API Documentation](file:///home/faysal/Projects/Tasks/Applifylab/social-task/api-docs.md), the platform supports the following core features:

### 🔐 Authentication
- **User Registration**: Create a new account with email and password.
- **Secure Login**: JWT-based authentication with Access and Refresh tokens.
- **Logout**: Securely terminate user sessions.

### 👤 Profile Management
- **Detailed Profiles**: View and manage user information, including bio, work, and location.
- **Media Customization**: Upload and update profile and cover pictures (powered by Cloudinary).
- **User Discovery**: Search for users by name or email.
- **Privacy Settings**: Control account visibility and personal information.

### 📝 Post & Feed
- **Global Feed**: A personalized timeline featuring posts from the community and friends.
- **Content Creation**: Post updates with text and/or images (up to 10MB).
- **Social Sharing**: Repost/Share public posts to your own timeline with custom captions.
- **Post Visibility**: Toggle posts between Public and Private visibility at any time.
- **Post Deletion**: Full control over removing your own content.

### ❤️ Interactions & Reactions
- **Expressive Reactions**: React to posts and comments with multiple types: `thumbs_up` 👍, `love` ❤️, `care` 🥰, `haha` 😂, and `angry` 😡.
- **Threaded Comments**: Add comments to posts for deeper engagement.
- **Comment Replies**: Reply to specific comments to maintain organized discussions.
- **Reaction Summaries**: View a breakdown of all reactions on any piece of content.

### 👥 Social Connectivity (Friends)
- **Friend Requests**: Send, accept, or reject friend requests to build your network.
- **Friendships Tracking**: Check friendship status (Pending, Accepted, etc.) with any user.
- **Friends List**: View yours and others' social circles.
- **Unfriending**: Easily manage and remove connections when needed.

### 🔔 Real-time Notifications
- **Automated Alerts**: Receive instant notifications for:
  - New reactions on your content.
  - New comments and replies.
  - Friend requests and acceptances.
  - Social shares of your posts.
- **Read Management**: Mark individual or all notifications as read.
- **Unread Count**: Real-time tracking of new notifications.

### 📸 Expiring Stories
- **Ephemeral Sharing**: Share image-based stories that automatically disappear after **24 hours**.
- **Viewer Tracking**: See exactly who has viewed your story.
- **Story Feed**: Watch stories from yourself and your friends, sorted by recency and view status.

### 🔖 Saved Content
- **Bookmarks**: Save/Unsave any post to your private "Saved" collection for later viewing.
- **Quick Access**: Easily browse your saved items from a dedicated section.

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **State Management**: [Redux Toolkit](https://redux-toolkit.js.org/) with RTK Query
- **Styling**: Vanilla CSS & [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Real-time**: [Socket.io-client](https://socket.io/)

### Backend
- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express 5](https://expressjs.com/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Database**: [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/)
- **Storage**: [Cloudinary](https://cloudinary.com/) (Image Management)
- **Real-time**: [Socket.IO](https://socket.io/)

---

## 🚀 Getting Started

### Prerequisites
- Node.js >= 18
- MongoDB (Running locally or via Atlas)
- A Cloudinary account for image storage

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repo-url>
   cd social-task
   ```

2. **Install Dependencies:**
   ```bash
   pnpm install
   ```

3. **Environment Setup:**
   Create a `.env` file in the root directory and add the following:
   ```env
   # Database
   DATABASE_URL=mongodb://localhost:27017/social-task

   # JWT
   JWT_SECRET=your_jwt_secret
   JWT_REFRESH_SECRET=your_refresh_secret

   # Cloudinary
   CLOUDINARY_CLOUD_NAME=your_name
   CLOUDINARY_API_KEY=your_key
   CLOUDINARY_API_SECRET=your_secret
   ```

4. **Run the Development Server:**
   ```bash
   pnpm dev
   ```

---

## 📁 Project Structure

```
.
├── app/               # Next.js App Router (Pages & UI)
│   ├── feed/          # News feed page
│   ├── profile/       # User profile management
│   ├── components/    # Reusable UI components
│   └── globals.css    # Global styling & design tokens
├── src/               # Core logic & Redux
│   ├── redux/         # Slices, APIs (RTK Query), and Store
│   └── Provider/      # Auth & Theme providers
├── public/            # Static assets (images, icons)
├── api-docs.md        # Detailed Backend API Documentation
└── package.json       # Dependencies & Scripts
```

---

## 📚 API Documentation

The backend provides a comprehensive REST API. Detailed documentation for all endpoints (Auth, Posts, Friends, etc.) can be found in the [api-docs.md](file:///home/faysal/Projects/Tasks/Applifylab/social-task/api-docs.md) file.

---

## 📄 License

ISC © Faysal Mridha
