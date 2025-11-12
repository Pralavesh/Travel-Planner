# 🚀 Quick Start Guide - Travel Planner

## ✅ Step 1: Install Dependencies (Already Done!)

Both backend and frontend dependencies have been installed:
- ✅ Backend: `travel-planner-mern/server/node_modules`
- ✅ Frontend: `travel-planner-mern/client/node_modules`

## ⚙️ Step 2: Configure Environment Variables

A `.env` file has been created in the `server/` directory. **You need to update it with your MongoDB connection:**

### Option A: Local MongoDB (if you have MongoDB installed locally)

Edit `server/.env` and make sure:
```env
MONGODB_URI=mongodb://localhost:27017/travel-planner
```

**Make sure MongoDB is running:**
- Windows: Check if MongoDB service is running in Services
- Or start it manually: `mongod`

### Option B: MongoDB Atlas (Cloud - Recommended for beginners)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a new cluster (free tier)
4. Click "Connect" → "Connect your application"
5. Copy the connection string
6. Replace `<password>` with your database password
7. Update `server/.env`:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/travel-planner
   ```

## 🎯 Step 3: Start the Backend Server

Open a terminal and run:

```bash
cd travel-planner-mern/server
npm run dev
```

You should see:
```
MongoDB connected successfully
Server running on port 5000
```

**Keep this terminal open!**

## 🎨 Step 4: Start the Frontend Server

Open a **NEW terminal** (keep the backend running) and run:

```bash
cd travel-planner-mern/client
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

## 🌐 Step 5: Open the Application

Open your browser and go to:
**http://localhost:5173**

## 🎉 You're Ready!

1. Click "Sign Up" to create an account
2. Create your first trip
3. Explore destinations
4. Track expenses

---

## 🔧 Troubleshooting

### "MongoDB connection error"
- Make sure MongoDB is running (local) or connection string is correct (Atlas)
- Check your `.env` file has the correct `MONGODB_URI`

### "Port 5000 already in use"
- Change `PORT` in `server/.env` to a different port (e.g., `5001`)
- Update `CLIENT_URL` in `.env` if needed

### "Port 5173 already in use"
- Vite will automatically use the next available port
- Or change it in `client/vite.config.js`

### "Cannot find module" errors
- Make sure you ran `npm install` in both `server/` and `client/` directories
- Delete `node_modules` and `package-lock.json`, then run `npm install` again

---

## 📝 Next Steps

- Read the full `README.md` for API documentation
- Get free API keys for better rate limits (optional):
  - OpenTripMap: https://opentripmap.io/docs
  - OpenRouteService: https://openrouteservice.org/dev/#/signup

