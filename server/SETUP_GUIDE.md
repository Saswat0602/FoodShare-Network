# 🚀 FoodShare Network - Complete Setup Guide

## 📋 **Prerequisites**

Before starting, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Docker** and **Docker Compose**
- **PostgreSQL** (if running locally without Docker)
- **Redis** (if running locally without Docker)

## 🛠️ **Quick Start (Recommended)**

### **1. Clone and Navigate**
```bash
# Navigate to the server directory
cd server

# Install dependencies
npm install
```

### **2. Environment Setup**
```bash
# Create environment file
cp .env.example .env

# Edit the .env file with your configuration
nano .env
```

**Required Environment Variables:**
```bash
# Database
DATABASE_URL="postgresql://foodshare:password@localhost:5434/foodshare_db"

# Authentication
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_EXPIRES_IN="7d"

# Google OAuth (Optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GOOGLE_CALLBACK_URL="http://localhost:5000/auth/google/callback"

# Redis
REDIS_URL="redis://localhost:6379"

# Application
PORT=5000
NODE_ENV=development
API_PREFIX="api/v1"
CORS_ORIGIN="http://localhost:3001"

# File Upload (Optional for development)
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_S3_BUCKET="foodshare-uploads"
AWS_REGION="us-west-2"

# Email Service (Optional for development)
EMAIL_SERVICE="sendgrid"
SENDGRID_API_KEY="your-sendgrid-api-key"
EMAIL_FROM="noreply@foodshare.app"

# Firebase (Optional for development)
FIREBASE_PROJECT_ID="your-firebase-project"
FIREBASE_PRIVATE_KEY="your-firebase-private-key"
FIREBASE_CLIENT_EMAIL="your-firebase-client-email"
```

### **3. Start Services with Docker**
```bash
# Start PostgreSQL and Redis
docker-compose up -d postgres redis

# Wait for services to be ready (about 30 seconds)
sleep 30
```

### **4. Database Setup**
```bash
# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# Seed initial data (optional)
npm run db:seed
```

### **5. Start Development Server**
```bash
# Start the development server
npm run start:dev
```

**Or use the provided script:**
```bash
# Use the development script (includes environment variables)
./start-dev.sh
```

## 🐳 **Docker Setup (Recommended for Development)**

### **One Command Docker Setup**
```bash
# Navigate to server directory and run:
./docker-setup.sh
```

### **Manual Docker Setup**
```bash
# Build and start all services
docker-compose up -d --build

# Wait for services to be ready
sleep 30

# Generate Prisma client
docker-compose exec backend npm run db:generate

# Run migrations
docker-compose exec backend npm run db:migrate

# Seed database with sample data
docker-compose exec backend npm run db:seed
```

### **Docker Commands**
```bash
# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Restart services
docker-compose restart

# Access backend shell
docker-compose exec backend sh

# Reseed database
make seed-fresh

# Reset everything
make dev-reset && make seed
```

### **Production Docker Setup**
```bash
# Build and start production services
docker-compose -f docker-compose.prod.yml up -d

# View production logs
docker-compose -f docker-compose.prod.yml logs -f app
```

## 📊 **Database Management**

### **Prisma Commands**
```bash
# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:migrate

# Deploy migrations (production)
npm run db:migrate:deploy

# Reset database (development only)
npm run db:reset

# Open Prisma Studio (database GUI)
npm run db:studio

# Seed database
npm run db:seed
```

### **Database Reset (Development)**
```bash
# Reset and reseed database
npm run db:reset
npm run db:seed
```

## 🔧 **Development Commands**

### **Basic Commands**
```bash
# Install dependencies
npm install

# Start development server
npm run start:dev

# Start in debug mode
npm run start:debug

# Build for production
npm run build

# Start production server
npm run start:prod
```

### **Code Quality**
```bash
# Lint code
npm run lint

# Format code
npm run format

# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run e2e tests
npm run test:e2e
```

## 🌐 **API Documentation**

Once the server is running, you can access:

- **Swagger API Documentation**: `http://localhost:5000/api`
- **Health Check**: `http://localhost:5000/health`
- **API Base URL**: `http://localhost:5000/api/v1`

## 📱 **Testing the API**

### **1. Health Check**
```bash
curl http://localhost:5000/health
```

### **2. Register a User**
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "role": "DONOR",
    "userType": "RESTAURANT",
    "profile": {
      "firstName": "John",
      "lastName": "Doe"
    },
    "address": {
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "country": "USA",
      "postalCode": "10001",
      "latitude": 40.7128,
      "longitude": -74.0060
    }
  }'
```

### **3. Login**
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### **4. Create a Donation (with token)**
```bash
curl -X POST http://localhost:5000/api/v1/donations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Fresh Vegetables",
    "description": "Surplus vegetables from restaurant",
    "category": "FRUITS_VEGETABLES",
    "quantity": 10,
    "unit": "kg",
    "addressId": "ADDRESS_ID",
    "availableFrom": "2024-01-01T10:00:00Z",
    "availableUntil": "2024-01-02T18:00:00Z",
    "urgency": "MEDIUM"
  }'
```

## 🔍 **Troubleshooting**

### **Common Issues**

#### **1. Database Connection Error**
```bash
# Check if PostgreSQL is running
docker-compose ps

# Restart PostgreSQL
docker-compose restart postgres

# Check database logs
docker-compose logs postgres
```

#### **2. Redis Connection Error**
```bash
# Check if Redis is running
docker-compose ps

# Restart Redis
docker-compose restart redis

# Check Redis logs
docker-compose logs redis
```

#### **3. Port Already in Use**
```bash
# Check what's using port 5000
lsof -i :5000

# Kill the process
kill -9 PID_NUMBER

# Or change port in .env file
PORT=5001
```

#### **4. Prisma Client Not Generated**
```bash
# Regenerate Prisma client
npm run db:generate

# Restart the development server
npm run start:dev
```

#### **5. Migration Issues**
```bash
# Reset database (development only)
npm run db:reset

# Or manually reset
docker-compose down
docker volume rm foodshare-network_postgres_data
docker-compose up -d postgres
npm run db:migrate
```

### **Development Scripts**

#### **Quick Reset (Development)**
```bash
#!/bin/bash
# Save as reset-dev.sh

echo "🔄 Resetting development environment..."

# Stop all services
docker-compose down

# Remove volumes
docker volume rm foodshare-network_postgres_data foodshare-network_redis_data

# Start services
docker-compose up -d postgres redis

# Wait for services
echo "⏳ Waiting for services to start..."
sleep 30

# Setup database
npm run db:generate
npm run db:migrate
npm run db:seed

# Start development server
npm run start:dev
```

#### **Production Setup Script**
```bash
#!/bin/bash
# Save as setup-prod.sh

echo "🚀 Setting up production environment..."

# Build application
npm run build

# Deploy migrations
npm run db:migrate:deploy

# Start production services
docker-compose -f docker-compose.prod.yml up -d

echo "✅ Production setup complete!"
```

## 📁 **Project Structure**

```
server/
├── src/
│   ├── modules/           # Feature modules
│   │   ├── auth/         # Authentication
│   │   ├── users/        # User management
│   │   ├── donations/    # Donation system
│   │   ├── claims/       # Claims management
│   │   ├── pickups/      # Pickup coordination
│   │   ├── notifications/ # Notification system
│   │   ├── ratings/      # Rating system
│   │   ├── websocket/    # Real-time features
│   │   ├── reports/      # Reporting system
│   │   ├── search/       # Search functionality
│   │   ├── uploads/      # File uploads
│   │   ├── verification/ # Document verification
│   │   ├── admin/        # Admin panel
│   │   ├── analytics/    # Analytics
│   │   ├── ai/          # AI features
│   │   ├── sustainability/ # Sustainability tracking
│   │   └── gamification/ # Gamification system
│   ├── shared/           # Shared services
│   ├── config/           # Configuration
│   └── main.ts           # Application entry point
├── prisma/
│   ├── schema.prisma     # Database schema
│   ├── migrations/       # Database migrations
│   └── seed.ts          # Database seeder
├── docker-compose.yml    # Development Docker setup
├── docker-compose.prod.yml # Production Docker setup
├── .env                  # Environment variables
└── package.json          # Dependencies and scripts
```

## 🚀 **Deployment Commands**

### **Development Deployment**
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f
```

### **Production Deployment**
```bash
# Build and deploy
docker-compose -f docker-compose.prod.yml up -d

# View production logs
docker-compose -f docker-compose.prod.yml logs -f
```

### **Manual Production Setup**
```bash
# Install production dependencies
npm ci --only=production

# Build application
npm run build

# Deploy migrations
npm run db:migrate:deploy

# Start production server
npm run start:prod
```

## 📞 **Support**

If you encounter any issues:

1. **Check the logs**: `docker-compose logs -f`
2. **Verify environment variables**: Ensure all required variables are set
3. **Check database connection**: Verify PostgreSQL is running
4. **Check Redis connection**: Verify Redis is running
5. **Review the troubleshooting section above**

## 🎉 **Success!**

Once you see the following message, your FoodShare Network server is running successfully:

```
[Nest] 1234   - 01/01/2024, 12:00:00 PM   [NestApplication] Nest application successfully started +0ms
```

Your API is now available at `http://localhost:5000`! 🚀 