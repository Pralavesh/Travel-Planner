# Travel Planner - Project Documentation

## 📋 Problem Statement

Planning a trip with friends or family is a complex and time-consuming process that involves multiple challenges:

1. **Lack of Centralized Planning**: Trip planning information is often scattered across multiple platforms (WhatsApp, email, notes apps), making it difficult to keep everyone on the same page and track all trip details in one place.

2. **Expense Management Challenges**: When traveling in groups, tracking shared expenses becomes complicated. People struggle to:

   - Remember who paid for what
   - Calculate how much each person owes
   - Split costs fairly among group members
   - Stay within the planned budget

3. **Destination Research Fragmentation**: Finding information about destinations, attractions, weather, and routes requires visiting multiple websites and apps, leading to inefficient planning and potential oversight of important details.

4. **Collaboration Difficulties**: Without a dedicated platform, coordinating trip plans among multiple people is challenging. Changes to itineraries, new suggestions, or updates are not communicated in real-time, leading to confusion and missed opportunities.

5. **Budget Overspending**: Without proper tracking and real-time updates, groups often exceed their planned budgets, leading to financial stress during or after the trip.

6. **Information Overload**: Travelers are overwhelmed by the amount of information available online, making it difficult to make informed decisions about destinations, accommodations, and activities.

## 🎯 Objectives

### Primary Objectives

1. **Centralized Trip Management**

   - Create a single platform where users can create, manage, and organize all trip-related information
   - Enable users to store trip details including destination, dates, budget, and itinerary in one place
   - Provide easy access to trip information from any device

2. **Collaborative Planning**

   - Allow trip owners to invite friends and family as members
   - Enable real-time collaboration on trip planning through Socket.IO
   - Facilitate shared access to trip information and updates

3. **Intelligent Expense Tracking**

   - Automatically split expenses equally among all trip members
   - Track who paid for what expense
   - Calculate individual contributions and remaining balances
   - Monitor total spending against the planned budget
   - Provide real-time expense summaries per member

4. **Destination Discovery & Research**

   - Integrate free APIs to help users discover attractions and points of interest
   - Provide weather forecasts for trip dates
   - Offer route planning between destinations
   - Enable currency exchange rate information
   - Allow users to save interesting places to their trip itinerary

5. **User-Friendly Interface**
   - Create an intuitive, modern UI using React and Tailwind CSS
   - Ensure responsive design for mobile and desktop access
   - Provide clear navigation and easy-to-use features

### Secondary Objectives

6. **Real-Time Updates**

   - Implement Socket.IO for live updates when members add expenses, places, or make changes
   - Ensure all members see changes instantly without page refresh

7. **Secure Authentication**

   - Implement JWT-based authentication for secure user access
   - Protect user data and trip information
   - Ensure only authorized users can access trips

8. **Scalable Architecture**

   - Build a RESTful API backend that can handle multiple concurrent users
   - Design database schema that supports future feature additions
   - Create modular code structure for easy maintenance and updates

9. **Cost-Effective Solution**
   - Utilize free APIs and open-source technologies
   - Minimize external service dependencies
   - Provide a solution that doesn't require expensive subscriptions

## 🛠️ Technology Stack

### Frontend

| Technology           | Version  | Purpose                                                    |
| -------------------- | -------- | ---------------------------------------------------------- |
| **React**            | 18.2.0   | UI library for building interactive user interfaces        |
| **Vite**             | 5.0.8    | Fast build tool and development server                     |
| **React Router DOM** | 6.20.1   | Client-side routing and navigation                         |
| **Tailwind CSS**     | 3.3.6    | Utility-first CSS framework for styling                    |
| **Axios**            | 1.6.2    | HTTP client for API requests                               |
| **Socket.IO Client** | 4.6.1    | Real-time bidirectional communication                      |
| **Context API**      | Built-in | State management for authentication and socket connections |

### Backend

| Technology             | Version | Purpose                                       |
| ---------------------- | ------- | --------------------------------------------- |
| **Node.js**            | 18+     | JavaScript runtime environment                |
| **Express.js**         | 4.18.2  | Web application framework for RESTful APIs    |
| **MongoDB**            | Latest  | NoSQL database for storing trip and user data |
| **Mongoose**           | 8.0.3   | MongoDB object modeling for Node.js           |
| **JWT (jsonwebtoken)** | 9.0.2   | Authentication and authorization tokens       |
| **bcryptjs**           | 2.4.3   | Password hashing for secure storage           |
| **Socket.IO**          | 4.6.1   | Real-time event-based communication           |
| **Axios**              | 1.6.2   | HTTP client for external API calls            |
| **CORS**               | 2.8.5   | Cross-Origin Resource Sharing middleware      |
| **Morgan**             | 1.10.0  | HTTP request logger middleware                |
| **dotenv**             | 16.3.1  | Environment variable management               |
| **nodemon**            | 3.0.2   | Development tool for auto-restarting server   |

### Database

| Technology        | Purpose                                           |
| ----------------- | ------------------------------------------------- |
| **MongoDB**       | Primary database for storing:                     |
|                   | - User accounts and authentication data           |
|                   | - Trip information (destination, dates, budget)   |
|                   | - Places/attractions for each trip                |
|                   | - Expense records and splits                      |
|                   | - Itinerary data (day-by-day activities)          |
| **MongoDB Atlas** | Cloud-hosted MongoDB option (free tier available) |

### External APIs (Free Tier)

| API                           | Purpose                                     |
| ----------------------------- | ------------------------------------------- |
| **OpenTripMap API**           | Discover attractions and points of interest |
| **Open-Meteo API**            | Weather forecasts for trip dates            |
| **OpenRouteService API**      | Route planning and optimization             |
| **Nominatim (OpenStreetMap)** | Geocoding and location search               |
| **Exchangerate.host**         | Currency exchange rates                     |

### Development Tools

| Tool             | Purpose                            |
| ---------------- | ---------------------------------- |
| **ESLint**       | Code linting and quality checks    |
| **Prettier**     | Code formatting (recommended)      |
| **PostCSS**      | CSS processing with Tailwind       |
| **Autoprefixer** | Automatic vendor prefixing for CSS |

### Architecture Pattern

- **MVC (Model-View-Controller)** pattern:
  - **Models**: MongoDB schemas (User, Trip, Expense, Itinerary)
  - **Views**: React components and pages
  - **Controllers**: Express route handlers
  - **Routes**: API endpoint definitions

### Deployment (Recommended)

| Service            | Purpose                               |
| ------------------ | ------------------------------------- |
| **Vercel/Netlify** | Frontend hosting (free tier)          |
| **Render/Railway** | Backend hosting (free tier available) |
| **MongoDB Atlas**  | Database hosting (free tier)          |

## 📊 System Architecture

```
┌─────────────────┐
│   React Client  │
│   (Port 5173)   │
└────────┬────────┘
         │ HTTP/REST API
         │ Socket.IO
         │
┌────────▼────────┐
│  Express Server │
│   (Port 5000)   │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐  ┌──▼────────┐
│MongoDB│  │External   │
│       │  │APIs       │
│Atlas  │  │(Free)     │
└───────┘  └───────────┘
```

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Protected API routes
- CORS configuration
- Environment variable management
- Input validation and sanitization

## 🚀 Key Features Implemented

1. ✅ User authentication (Signup/Login)
2. ✅ Trip creation and management
3. ✅ Member invitation system
4. ✅ Expense tracking with automatic splitting
5. ✅ Place discovery and saving
6. ✅ Real-time updates via Socket.IO
7. ✅ Budget tracking and summaries
8. ✅ Weather and route information
9. ✅ Responsive UI design

---

**Project Status**: ✅ Fully Functional MVP

**Last Updated**: 2024
