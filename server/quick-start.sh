#!/bin/bash

echo "🚀 FoodShare Network - Quick Start Script"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in the server directory
if [ ! -f "package.json" ]; then
    print_error "Please run this script from the server directory"
    exit 1
fi

# Step 1: Check prerequisites
print_status "Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js v18 or higher."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version 18 or higher is required. Current version: $(node -v)"
    exit 1
fi

print_success "Node.js version: $(node -v)"

# Check npm
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed."
    exit 1
fi

print_success "npm version: $(npm -v)"

# Check Docker
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker and Docker Compose."
    exit 1
fi

print_success "Docker version: $(docker --version)"

# Check Docker Compose
if ! command -v docker-compose &> /dev/null; then
    print_error "Docker Compose is not installed."
    exit 1
fi

print_success "Docker Compose version: $(docker-compose --version)"

# Step 2: Install dependencies
print_status "Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    print_error "Failed to install dependencies"
    exit 1
fi

print_success "Dependencies installed successfully"

# Step 3: Environment setup
print_status "Setting up environment..."

if [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
        cp .env.example .env
        print_success "Created .env file from .env.example"
    else
        print_warning "No .env.example found. Creating basic .env file..."
        cat > .env << EOF
# Database
DATABASE_URL="postgresql://foodshare:password@localhost:5434/foodshare_db"

# Authentication
JWT_SECRET="dev-jwt-secret-key-change-in-production"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_EXPIRES_IN="7d"

# Redis
REDIS_URL="redis://localhost:6379"

# Application
PORT=5000
NODE_ENV=development
API_PREFIX="api/v1"
CORS_ORIGIN="http://localhost:3001"
EOF
        print_success "Created basic .env file"
    fi
else
    print_warning ".env file already exists"
fi

# Step 4: Start Docker services
print_status "Starting Docker services..."
docker-compose up -d postgres redis

if [ $? -ne 0 ]; then
    print_error "Failed to start Docker services"
    exit 1
fi

print_success "Docker services started"

# Step 5: Wait for services to be ready
print_status "Waiting for services to be ready..."
sleep 30

# Step 6: Database setup
print_status "Setting up database..."

# Generate Prisma client
print_status "Generating Prisma client..."
npm run db:generate

if [ $? -ne 0 ]; then
    print_error "Failed to generate Prisma client"
    exit 1
fi

print_success "Prisma client generated"

# Run migrations
print_status "Running database migrations..."
npm run db:migrate

if [ $? -ne 0 ]; then
    print_error "Failed to run database migrations"
    exit 1
fi

print_success "Database migrations completed"

# Seed database (optional)
read -p "Do you want to seed the database with sample data? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    print_status "Seeding database..."
    npm run db:seed
    
    if [ $? -ne 0 ]; then
        print_warning "Failed to seed database (this is optional)"
    else
        print_success "Database seeded successfully"
    fi
fi

# Step 7: Start development server
print_status "Starting development server..."
print_success "Setup complete! Starting the server..."

echo ""
echo "🎉 FoodShare Network is ready!"
echo "=============================="
echo "🌐 API Documentation: http://localhost:5000/api"
echo "🏥 Health Check: http://localhost:5000/health"
echo "📱 API Base URL: http://localhost:5000/api/v1"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Start the development server
npm run start:dev 