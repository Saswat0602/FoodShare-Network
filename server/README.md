# FoodShare Network Backend

A comprehensive NestJS backend for the FoodShare Network platform, enabling food donation and distribution management.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- PostgreSQL 15+
- Redis 7+

### Development Setup

1. **Clone and navigate to the server directory:**
   ```bash
   cd server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start the development environment:**
```bash
   make dev
```

5. **Run database migrations:**
   ```bash
   make migrate
   ```

6. **Seed the database:**
```bash
   make seed
   ```

### Available Make Commands

#### Development Commands
- `make dev` - Start development environment
- `make dev-build` - Build and start development environment
- `make dev-down` - Stop development environment
- `make dev-restart` - Restart development environment
- `make dev-logs` - View development logs

#### Database Commands
- `make migrate` - Run database migrations
- `make migrate-reset` - Reset database
- `make migrate-deploy` - Deploy migrations
- `make migrate-status` - Check migration status
- `make studio` - Open Prisma Studio
- `make seed` - Seed database with sample data

#### Production Commands
- `make prod` - Start production environment
- `make prod-build` - Build and start production environment
- `make prod-down` - Stop production environment
- `make prod-restart` - Restart production environment

## 📊 Database Schema

The application uses PostgreSQL with Prisma ORM. Key entities include:

- **Users** - Donors, charities, volunteers, and admins
- **Donations** - Food items available for donation
- **Claims** - Requests to receive donations
- **Pickups** - Coordination of food pickup and delivery
- **Ratings** - User feedback and reviews
- **Notifications** - Real-time notifications system

## 🔧 API Documentation

Once the application is running, you can access:

- **API Base URL:** `http://localhost:3000/api/v1`
- **Swagger Documentation:** `http://localhost:3000/api/docs`
- **Adminer (Database UI):** `http://localhost:8080`

## 🏗️ Architecture

### Technology Stack

- **Framework:** NestJS 10
- **Database:** PostgreSQL 15
- **ORM:** Prisma 5
- **Cache:** Redis
- **Queue:** Bull Queue
- **Authentication:** JWT + Refresh Tokens
- **File Storage:** AWS S3
- **Real-time:** Socket.IO
- **Documentation:** Swagger/OpenAPI

### Project Structure

```
src/
├── config/                 # Configuration files
├── modules/               # Feature modules
│   ├── auth/             # Authentication
│   ├── users/            # User management
│   ├── donations/        # Donation management
│   ├── claims/           # Claim management
│   ├── pickups/          # Pickup coordination
│   ├── ratings/          # Rating system
│   ├── notifications/    # Notification system
│   └── admin/            # Admin panel
├── shared/               # Shared services
│   ├── database/         # Database services
│   ├── storage/          # File storage
│   ├── cache/            # Caching
│   └── queue/            # Queue processing
└── common/               # Common utilities
    ├── decorators/       # Custom decorators
    ├── guards/           # Route guards
    ├── interceptors/     # Request/Response interceptors
    └── pipes/            # Validation pipes
```

## 🔐 Authentication

The application uses JWT-based authentication with refresh tokens:

- **Access Token:** 15 minutes expiry
- **Refresh Token:** 7 days expiry
- **Role-based Access:** Donor, Charity, Volunteer, Admin

## 📱 Real-time Features

- Real-time notifications via WebSocket
- Live pickup tracking
- Instant messaging between users
- Push notifications via Firebase

## 🚀 Deployment

### Production Deployment

1. **Set up production environment variables**
2. **Build and deploy:**
   ```bash
   make prod-build
   ```

### Docker Deployment

The application is containerized with Docker:

- **Backend:** NestJS application
- **PostgreSQL:** Database
- **Redis:** Cache and queue
- **Adminer:** Database management UI

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📈 Monitoring

- Health checks at `/health`
- Prometheus metrics
- Structured logging
- Error tracking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:

- Create an issue in the repository
- Contact the development team
- Check the documentation at `/api/docs`

## 🔄 Environment Variables

Key environment variables:

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/foodshare_db"

# Authentication
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_EXPIRES_IN="7d"

# Redis
REDIS_URL="redis://localhost:6379"

# AWS S3
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
AWS_S3_BUCKET="your-bucket-name"

# Firebase
FIREBASE_PROJECT_ID="your-project-id"
FIREBASE_PRIVATE_KEY="your-private-key"
FIREBASE_CLIENT_EMAIL="your-client-email"
```

## 🎯 Sample Users

After seeding, you can login with:

- **Admin:** `admin@foodshare.app` / `admin123`
- **Donor:** `donor@foodshare.app` / `donor123`
- **Charity:** `charity@foodshare.app` / `charity123`
- **Volunteer:** `volunteer@foodshare.app` / `volunteer123`
