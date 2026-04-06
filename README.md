# 🚀 Social Media Platform

A modern, full-stack social media application built with a robust **Next.js** frontend and a powerful **Node.js/Express** backend. This platform provides a seamless user experience for connecting, sharing, and interacting in real-time.

---

## 🌟 Project Overview

This project is a comprehensive social media ecosystem designed for high performance and rich user engagement. From real-time notifications to expiring stories, it covers all the core functionalities of a modern social network.

### What you can do with this project:

- **🔐 Privacy & Security**: Secure registration and login using JWT-based authentication.
- **📱 Dynamic Feed**: Explore a real-time feed of posts from the community.
- **✍️ Content Creation**: Create and share posts with text and high-quality images.
- **📢 Social Sharing**: Share interesting posts from others directly to your own timeline.
- **❤️ Expressive Reactions**: Interact with content using a variety of reactions (Like, Love, Care, Haha, Angry).
- **💬 Meaningful Conversations**: Engage in threaded discussions with comments and nested replies.
- **👥 Friend System**: Build your network by sending, accepting, or rejecting friend requests.
- **🔔 Real-time Notifications**: Get instant updates via Socket.IO when someone interacts with your content or sends a request.
- **📸 24-Hour Stories**: Share fleeting moments that automatically disappear after 24 hours.
- **🔖 Content Bookmarking**: Save your favorite posts to a personal "Saved" collection for quick access.
- **👤 Profile Personalization**: Customize your profile with a bio, work info, and dynamic profile/cover pictures.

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
- a Cloudinary account for image storage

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
