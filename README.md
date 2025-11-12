# 🗺️ Travel Planner - MERN Stack Application

A complete full-stack travel planning application built with MongoDB, Express, React, and Node.js. Plan trips, track expenses, explore destinations, and collaborate with friends in real-time.

## ✨ Features

- **🔐 Authentication**: JWT-based user authentication with signup/login
- **✈️ Trip Management**: Create, view, and manage trips with destinations, dates, and budgets
- **💰 Expense Tracking**: Track expenses per trip, split costs among members, and monitor budget
- **🌍 Destination Exploration**: Search places using OpenTripMap API
- **🌤️ Weather Forecasts**: Get weather information for trip dates
- **🗺️ Route Planning**: Calculate routes between destinations
- **💱 Currency Exchange**: Get real-time exchange rates
- **⚡ Real-time Updates**: Socket.IO for collaborative trip editing
- **👥 Team Collaboration**: Invite friends to trips and share expenses

## 🏗️ Project Structure

```
travel-planner-mern/
├── server/                 # Node.js + Express backend
│   ├── controllers/        # Route controllers
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── middleware/        # Auth middleware
│   └── server.js          # Entry point
├── client/                # React + Vite frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── context/       # Context providers
│   │   ├── pages/         # Page components
│   │   └── App.jsx        # Main app component
│   └── package.json
├── .env.example           # Environment variables template
└── README.md              # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn

### Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd travel-planner-mern
   ```

2. **Set up the backend:**
   ```bash
   cd server
   npm install
   ```

3. **Set up the frontend:**
   ```bash
   cd ../client
   npm install
   ```

4. **Configure environment variables:**
   
   Create a `.env` file in the `server/` directory:
   ```bash
   cd ../server
   cp .env.example .env
   ```
   
   Edit `.env` and add your configuration:
   ```env
   PORT=5000
   CLIENT_URL=http://localhost:5173
   MONGODB_URI=mongodb://localhost:27017/travel-planner
   # Or for MongoDB Atlas:
   # MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/travel-planner
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   OPENTRIPMAP_API_KEY=your-opentripmap-key
   OPENROUTESERVICE_API_KEY=your-openrouteservice-key
   ```

### MongoDB Setup

#### Option 1: Local MongoDB

1. Install MongoDB locally: https://www.mongodb.com/try/download/community
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/travel-planner`

#### Option 2: MongoDB Atlas (Cloud)

1. Create a free account at https://www.mongodb.com/cloud/atlas
2. Create a new cluster
3. Create a database user
4. Whitelist your IP address (or use `0.0.0.0/0` for development)
5. Get your connection string and add it to `.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/travel-planner
   ```

### Running the Application

1. **Start the backend server:**
   ```bash
   cd server
   npm run dev
   ```
   Server will run on `http://localhost:5000`

2. **Start the frontend (in a new terminal):**
   ```bash
   cd client
   npm run dev
   ```
   Frontend will run on `http://localhost:5173`

3. **Open your browser:**
   Navigate to `http://localhost:5173`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Trips
- `GET /api/trips` - Get all user trips (protected)
- `POST /api/trips` - Create new trip (protected)
- `GET /api/trips/:id` - Get trip by ID (protected)
- `PUT /api/trips/:id` - Update trip (protected)
- `DELETE /api/trips/:id` - Delete trip (protected)
- `POST /api/trips/:id/places` - Add place to trip (protected)
- `DELETE /api/trips/:id/places/:placeId` - Remove place (protected)
- `POST /api/trips/:id/invite` - Invite member (protected)
- `DELETE /api/trips/:id/members/:userId` - Remove member (protected)

### Expenses
- `GET /api/expenses/trip/:tripId` - Get trip expenses (protected)
- `POST /api/expenses` - Create expense (protected)
- `PUT /api/expenses/:id` - Update expense (protected)
- `DELETE /api/expenses/:id` - Delete expense (protected)
- `GET /api/expenses/trip/:tripId/summary` - Get expense summary (protected)

### Explore
- `GET /api/explore/places?city=Paris` - Get places for a city
- `GET /api/explore/weather?lat=48.85&lon=2.35` - Get weather forecast
- `GET /api/explore/route?from=A&to=B` - Get route between locations
- `GET /api/explore/geocode?query=Paris` - Geocode location
- `GET /api/explore/exchange-rate?from=USD&to=EUR` - Get exchange rate

## 🔑 Free API Keys (Optional)

Some features work without API keys, but getting keys improves rate limits:

1. **OpenTripMap** (for places/attractions):
   - Visit: https://opentripmap.io/docs
   - Sign up and get your API key
   - Add to `.env`: `OPENTRIPMAP_API_KEY=your-key`

2. **OpenRouteService** (for route planning):
   - Visit: https://openrouteservice.org/dev/#/signup
   - Sign up and get your API key
   - Add to `.env`: `OPENROUTESERVICE_API_KEY=your-key`

**Note:** Nominatim, Open-Meteo, and Exchangerate.host work without keys but may have rate limits.

## 🛠️ Technologies Used

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- Socket.IO for real-time features
- Axios for external API calls

### Frontend
- React 18
- Vite
- React Router
- Tailwind CSS
- Axios
- Socket.IO Client
- Context API for state management

## 📝 Development Scripts

### Backend
- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server

### Frontend
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 🔒 Security Notes

- Never commit `.env` files to version control
- Use strong, random JWT secrets in production
- Implement rate limiting for production
- Use HTTPS in production
- Validate and sanitize all user inputs

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running (local) or connection string is correct (Atlas)
- Check firewall settings for MongoDB Atlas
- Verify database user credentials

### Port Already in Use
- Change `PORT` in `.env` for backend
- Change port in `vite.config.js` for frontend

### CORS Issues
- Ensure `CLIENT_URL` in `.env` matches your frontend URL
- Check CORS configuration in `server.js`

## 📄 License

This project is open source and available for educational purposes.

## 🤝 Contributing

Feel free to fork, modify, and use this project as a starting point for your own travel planning application!

---

**Happy Travel Planning! ✈️🌍**


