# 🚀 FoodShare Network - Backend API

A comprehensive food sharing platform built with NestJS, featuring AI-powered matching, sustainability tracking, and gamification.

## 🎯 **Quick Start**

### **One Command Setup (Recommended)**
```bash
# Navigate to server directory
cd server

# Run the automated setup script (local development)
./setup.sh

# OR run Docker setup (recommended for development)
./docker-setup.sh
```

### **Manual Setup**
```bash
# Install dependencies
npm install

# Start services
docker-compose up -d postgres redis

# Setup database
npm run db:generate
npm run db:migrate

# Seed database
npm run db:seed

# Start development server
npm run start:dev
```

## 📋 **Prerequisites**

- Node.js (v18 or higher)
- npm or yarn
- Docker and Docker Compose
- PostgreSQL (if running locally)
- Redis (if running locally)

## 🏗️ **Architecture**

### **Core Technologies**
- **Framework**: NestJS (Node.js)
- **Database**: PostgreSQL 15+
- **ORM**: Prisma 5.x
- **Authentication**: JWT + Google OAuth
- **Cache**: Redis
- **Real-time**: Socket.IO
- **File Storage**: AWS S3
- **Documentation**: Swagger/OpenAPI

### **Modules**
- **Auth** - JWT authentication & Google OAuth
- **Users** - User management & profiles
- **Donations** - Food donation system
- **Claims** - Donation claiming
- **Pickups** - Pickup coordination
- **Notifications** - Push, email, SMS
- **Ratings** - Review system
- **WebSocket** - Real-time features
- **Reports** - Community moderation
- **Search** - Advanced search
- **Uploads** - File management
- **Verification** - Document verification
- **Admin** - Admin panel
- **Analytics** - Comprehensive reporting
- **AI** - Smart features & predictions
- **Sustainability** - Environmental impact
- **Gamification** - User engagement

## 🚀 **Features**

### **🤖 AI-Powered Intelligence**
- Food quality assessment
- Demand prediction
- Route optimization
- Smart pricing
- Predictive notifications

### **🌱 Sustainability Tracking**
- Environmental impact metrics
- Carbon footprint calculation
- Achievement system
- Community reports

### **🎮 Gamification**
- Points and rewards
- Achievement badges
- Leaderboards
- Community challenges

### **💡 Smart Features**
- Flexible pricing (free/paid)
- Intelligent matching
- Real-time updates
- Advanced search
- Multi-user types

## 📊 **API Documentation**

Once running, access:
- **Swagger UI**: `http://localhost:5000/api`
- **Health Check**: `http://localhost:5000/health`
- **API Base**: `http://localhost:5000/api/v1`
- **Adminer (Database)**: `http://localhost:8081`

## 🔧 **Development**

### **Available Scripts**
```bash
# Development
npm run start:dev          # Start development server
npm run start:debug        # Start in debug mode
npm run build             # Build for production
npm run start:prod        # Start production server

# Database
npm run db:generate       # Generate Prisma client
npm run db:migrate        # Run migrations
npm run db:reset          # Reset database
npm run db:studio         # Open Prisma Studio
npm run db:seed           # Seed database

# Code Quality
npm run lint              # Lint code
npm run format            # Format code
npm run test              # Run tests
npm run test:e2e          # Run e2e tests
```

### **Environment Variables**
```bash
# Required
DATABASE_URL="postgresql://foodshare:password@localhost:5434/foodshare_db"
JWT_SECRET="your-super-secret-jwt-key"
REDIS_URL="redis://localhost:6379"
PORT=5000

# Optional
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
SENDGRID_API_KEY="your-sendgrid-api-key"
FIREBASE_PROJECT_ID="your-firebase-project"
```

## 🐳 **Docker**

### **Development**
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f
```

### **Production**
```bash
# Build and deploy
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

## 🔍 **Troubleshooting**

### **Common Issues**

**Database Connection Error**
```bash
# Restart PostgreSQL
docker-compose restart postgres

# Check logs
docker-compose logs postgres
```

**Port Already in Use**
```bash
# Check what's using port 5000
lsof -i :5000

# Change port in .env
PORT=5001
```

**Prisma Client Not Generated**
```bash
npm run db:generate
npm run start:dev
```

## 📁 **Project Structure**

```
src/
├── modules/              # Feature modules
│   ├── auth/            # Authentication
│   ├── users/           # User management
│   ├── donations/       # Donation system
│   ├── claims/          # Claims management
│   ├── pickups/         # Pickup coordination
│   ├── notifications/   # Notification system
│   ├── ratings/         # Rating system
│   ├── websocket/       # Real-time features
│   ├── reports/         # Reporting system
│   ├── search/          # Search functionality
│   ├── uploads/         # File uploads
│   ├── verification/    # Document verification
│   ├── admin/           # Admin panel
│   ├── analytics/       # Analytics
│   ├── ai/             # AI features
│   ├── sustainability/  # Sustainability tracking
│   └── gamification/    # Gamification system
├── shared/              # Shared services
├── config/              # Configuration
└── main.ts              # Application entry point
```

## 🚀 **Deployment**

### **Production Checklist**
- [ ] Set up production environment variables
- [ ] Configure production database
- [ ] Set up Redis instance
- [ ] Configure AWS S3 for file storage
- [ ] Set up Firebase for push notifications
- [ ] Configure email service
- [ ] Set up monitoring and logging
- [ ] Configure SSL certificates
- [ ] Set up CDN for static assets
- [ ] Configure load balancer

### **Deployment Commands**
```bash
# Build application
npm run build

# Deploy migrations
npm run db:migrate:deploy

# Start production
docker-compose -f docker-compose.prod.yml up -d
```

## 📞 **Support**

For detailed setup instructions, see [SETUP_GUIDE.md](./SETUP_GUIDE.md)

For production readiness checklist, see [PRODUCTION_READY_CHECKLIST.md](./PRODUCTION_READY_CHECKLIST.md)

## 🎉 **Success!**

Your FoodShare Network API is now running at `http://localhost:5000`! 🚀

### **🔑 Login Credentials**
- **Admin**: `admin@foodshare.app` / `admin123`
- **Super Admin**: `superadmin@foodshare.app` / `super123`
- **Users**: `user1@foodshare.app` to `user10@foodshare.app` / `password123`

### **📊 Database Access (Adminer)**
- **URL**: `http://localhost:8081`
- **System**: PostgreSQL
- **Server**: `postgres`
- **Username**: `foodshare`
- **Password**: `password`
- **Database**: `foodshare_db`
