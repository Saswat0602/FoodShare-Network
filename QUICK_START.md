# FoodShare Network - Quick Start Guide

This guide will help you quickly set up and run all FoodShare Network services.

## 📋 Prerequisites

Before running the scripts, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** (comes with Node.js)
- **Docker Desktop** (must be running)
- **make** (usually pre-installed on macOS/Linux)

## 🚀 Quick Start Scripts

We provide several convenient scripts in the root directory to manage your development environment:

### 1. **`setup-and-run.sh`** - Complete Setup & Run
Installs all dependencies and starts all services in one command.

```bash
./setup-and-run.sh
```

**What it does:**
- Installs npm dependencies in `food_share_web/` and `food_share/`
- Starts the backend server using Docker
- Opens the web dev server in a new terminal
- Opens the mobile Metro bundler in a new terminal

**Options:**
```bash
./setup-and-run.sh --skip-install     # Skip dependency installation
./setup-and-run.sh --skip-backend     # Don't start backend
./setup-and-run.sh --skip-web         # Don't start web server
./setup-and-run.sh --skip-mobile      # Don't start mobile server
./setup-and-run.sh --help             # Show help
```

---

### 2. **`setup.sh`** - Install Dependencies Only
Only installs dependencies without starting services.

```bash
./setup.sh
```

**What it does:**
- Installs npm dependencies in `food_share_web/`
- Installs npm dependencies in `food_share/`
- Server dependencies are handled by Docker automatically

---

### 3. **`run.sh`** - Start All Services
Starts all services (assumes dependencies are already installed).

```bash
./run.sh
```

**What it does:**
- Starts the backend server using Docker
- Opens the web dev server in a new terminal
- Opens the mobile Metro bundler in a new terminal

**Options:**
```bash
./run.sh --skip-backend     # Don't start backend
./run.sh --skip-web         # Don't start web server
./run.sh --skip-mobile      # Don't start mobile server
./run.sh --help             # Show help
```

---

### 4. **`stop.sh`** - Stop All Services
Stops all running services.

```bash
./stop.sh
```

**What it does:**
- Stops the Docker backend containers
- Kills the web dev server (port 3001)
- Kills the Metro bundler (port 8081)

---

## 🔗 Service URLs

Once all services are running, you can access them at:

| Service | URL | Description |
|---------|-----|-------------|
| **Backend API** | http://localhost:3000 | NestJS REST API |
| **API Documentation** | http://localhost:3000/api | Swagger API docs |
| **Web App** | http://localhost:3001 | Next.js web application |
| **Metro Bundler** | http://localhost:8081 | React Native bundler |

---

## 📱 Running Mobile App

After starting the Metro bundler with `./run.sh`, you can run the mobile app on:

### iOS (macOS only):
```bash
cd food_share
npm run ios
```

### Android:
```bash
cd food_share
npm run android
```

**Note:** Make sure you have:
- Xcode installed (for iOS)
- Android Studio and an emulator set up (for Android)

---

## 🛠️ Useful Backend Commands

These commands use the Makefile in the `server/` directory:

```bash
# View backend logs
cd server && make backend-logs

# Stop backend
cd server && make dev-down

# Restart backend
cd server && make dev-restart

# Open Prisma Studio (Database GUI)
cd server && make studio

# Run database migrations
cd server && make migrate

# Seed database with test data
cd server && make seed

# Fresh seed (reset + seed)
cd server && make seed-fresh

# Access backend container shell
cd server && make shell
```

---

## 🔄 Common Workflows

### First Time Setup
```bash
# Install dependencies and start everything
./setup-and-run.sh
```

### Daily Development
```bash
# Start all services (after first setup)
./run.sh

# Or start specific services
./run.sh --skip-mobile          # Just backend + web
./run.sh --skip-web --skip-mobile  # Just backend
```

### Working on Specific Parts
```bash
# Backend only
cd server && make dev

# Web only
cd food_share_web && npm run dev

# Mobile only
cd food_share && npm start
```

### Shutting Down
```bash
# Stop all services
./stop.sh

# Or manually stop backend
cd server && make dev-down
```

---

## 🐛 Troubleshooting

### Docker not running
**Error:** `Docker is not running. Please start Docker Desktop.`

**Solution:** Open Docker Desktop and wait for it to fully start.

---

### Port already in use
**Error:** Port 3000, 3001, or 8081 is already in use.

**Solution:** 
```bash
# Find and kill the process using the port
lsof -ti:3000 | xargs kill    # Backend
lsof -ti:3001 | xargs kill    # Web
lsof -ti:8081 | xargs kill    # Mobile

# Or use stop script
./stop.sh
```

---

### Dependencies out of sync
**Error:** Module not found or weird errors.

**Solution:** Reinstall dependencies
```bash
cd food_share_web && rm -rf node_modules && npm install
cd ../food_share && rm -rf node_modules && npm install
cd ../server && make rebuild
```

---

### Backend container issues
**Error:** Backend container won't start or crashes.

**Solution:** Rebuild the Docker containers
```bash
cd server
make rebuild
```

---

### Database migration issues
**Error:** Prisma schema out of sync.

**Solution:** Run migrations
```bash
cd server
make migrate        # Development
# or
make migrate-reset  # Reset database (WARNING: deletes all data)
```

---

## 📁 Project Structure

```
FoodShare-Network/
├── server/              # NestJS backend (runs in Docker)
├── food_share_web/      # Next.js web app
├── food_share/          # React Native mobile app
├── setup-and-run.sh     # Install deps + start all services
├── setup.sh             # Install dependencies only
├── run.sh               # Start all services
├── stop.sh              # Stop all services
└── QUICK_START.md       # This file
```

---

## 🔐 Environment Variables

Make sure you have the necessary `.env` files:

- **`server/.env`** - Backend environment variables (database, JWT, etc.)
- **`food_share_web/.env.local`** - Web app environment variables
- **`food_share/.env`** - Mobile app environment variables

Check the respective README files in each directory for required variables.

---

## 💡 Tips

1. **Always start with Docker running** - The backend needs Docker Desktop.
2. **Use `make` commands for backend** - They're optimized for Docker.
3. **Terminal multiplexer recommended** - Consider using `tmux` or iTerm2 for managing multiple terminals.
4. **Check logs if something fails** - `make backend-logs` is your friend.
5. **Fresh start if stuck** - `./stop.sh && make clean-dev && ./setup-and-run.sh`

---

## 📞 Need Help?

- Check the main README files in each project directory
- View backend API docs at http://localhost:3000/api
- Check backend logs: `cd server && make backend-logs`
- Check the Makefile for more commands: `cat server/Makefile`

---

**Happy coding! 🚀**
