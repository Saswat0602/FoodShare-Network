#!/bin/bash

echo "🐳 FoodShare Network - Docker Setup"
echo "==================================="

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
if [ ! -f "docker-compose.yml" ]; then
    print_error "Please run this script from the server directory"
    exit 1
fi

# Step 1: Build and start services
print_status "Building and starting Docker services..."
docker-compose up -d --build

if [ $? -ne 0 ]; then
    print_error "Failed to start Docker services"
    exit 1
fi

print_success "Docker services started"

# Step 2: Wait for services to be ready
print_status "Waiting for services to be ready..."
sleep 30

# Step 3: Generate Prisma client
print_status "Generating Prisma client..."
docker-compose exec backend npm run db:generate

if [ $? -ne 0 ]; then
    print_error "Failed to generate Prisma client"
    exit 1
fi

print_success "Prisma client generated"

# Step 4: Run migrations
print_status "Running database migrations..."
docker-compose exec backend npm run db:migrate

if [ $? -ne 0 ]; then
    print_error "Failed to run database migrations"
    exit 1
fi

print_success "Database migrations completed"

# Step 5: Seed the database
print_status "Seeding database with sample data..."
docker-compose exec backend npm run db:seed

if [ $? -ne 0 ]; then
    print_error "Failed to seed database"
    exit 1
fi

print_success "Database seeded successfully"

echo ""
echo "🎉 FoodShare Network is ready!"
echo "=============================="
echo "🌐 API: http://localhost:5000"
echo "📚 Swagger Documentation: http://localhost:5000/api"
echo "🗄️  Adminer (Database): http://localhost:8081"
echo ""
echo "🔑 Login Credentials:"
echo "   Admin: admin@foodshare.app / admin123"
echo "   Super Admin: superadmin@foodshare.app / super123"
echo "   Users: user1@foodshare.app to user10@foodshare.app / password123"
echo ""
echo "📊 Database Connection (Adminer):"
echo "   System: PostgreSQL"
echo "   Server: postgres"
echo "   Username: foodshare"
echo "   Password: password"
echo "   Database: foodshare_db"
echo ""
echo "🐳 Docker Commands:"
echo "   View logs: docker-compose logs -f"
echo "   Stop services: docker-compose down"
echo "   Restart: docker-compose restart"
echo "   Shell access: docker-compose exec backend sh"
echo ""
echo "🔄 Useful Commands:"
echo "   Reseed database: make seed-fresh"
echo "   Reset everything: make dev-reset && make seed"
echo "   View database: make studio"
echo "" 