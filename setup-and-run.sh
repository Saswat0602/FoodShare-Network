#!/bin/bash

# FoodShare Network - Setup and Run Script
# This script installs dependencies and starts all services

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Script directory
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo -e "${BLUE}╔══════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║         FoodShare Network - Setup & Run Script          ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════════════════════════╝${NC}\n"

# Function to print section headers
print_section() {
    echo -e "\n${YELLOW}▶ $1${NC}\n"
}

# Function to print success messages
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

# Function to print error messages
print_error() {
    echo -e "${RED}✗ $1${NC}"
}

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install Node.js and npm first."
    exit 1
fi

# Check if Docker is installed and running
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    exit 1
fi

if ! docker info &> /dev/null; then
    print_error "Docker is not running. Please start Docker Desktop."
    exit 1
fi

# Check if make is installed
if ! command -v make &> /dev/null; then
    print_error "make is not installed. Please install make first."
    exit 1
fi

# Parse command line arguments
SKIP_INSTALL=false
SKIP_BACKEND=false
SKIP_WEB=false
SKIP_MOBILE=false

while [[ $# -gt 0 ]]; do
    case $1 in
        --skip-install)
            SKIP_INSTALL=true
            shift
            ;;
        --skip-backend)
            SKIP_BACKEND=true
            shift
            ;;
        --skip-web)
            SKIP_WEB=true
            shift
            ;;
        --skip-mobile)
            SKIP_MOBILE=true
            shift
            ;;
        --help)
            echo "Usage: ./setup-and-run.sh [OPTIONS]"
            echo ""
            echo "Options:"
            echo "  --skip-install   Skip npm install step"
            echo "  --skip-backend   Don't start the backend server"
            echo "  --skip-web       Don't start the web server"
            echo "  --skip-mobile    Don't start the mobile server"
            echo "  --help           Show this help message"
            exit 0
            ;;
        *)
            print_error "Unknown option: $1"
            echo "Use --help for usage information"
            exit 1
            ;;
    esac
done

# Install dependencies
if [ "$SKIP_INSTALL" = false ]; then
    print_section "Installing Dependencies"
    
    # Install web dependencies
    echo -e "${BLUE}Installing food_share_web dependencies...${NC}"
    cd "$ROOT_DIR/food_share_web"
    npm install
    print_success "Web dependencies installed"
    
    # Install mobile dependencies
    echo -e "\n${BLUE}Installing food_share (mobile) dependencies...${NC}"
    cd "$ROOT_DIR/food_share"
    npm install
    print_success "Mobile dependencies installed"
    
    print_success "All dependencies installed successfully!"
else
    print_section "Skipping dependency installation"
fi

# Start backend with Docker
if [ "$SKIP_BACKEND" = false ]; then
    print_section "Starting Backend Server (Docker)"
    cd "$ROOT_DIR/server"
    
    # Check if backend is already running
    if docker ps | grep -q "foodshare.*backend"; then
        echo -e "${YELLOW}Backend is already running. Restarting...${NC}"
        make dev-restart
    else
        make dev
    fi
    
    print_success "Backend server started"
    echo -e "${BLUE}Backend API will be available at: http://localhost:3000${NC}"
else
    print_section "Skipping backend server"
fi

# Start web server
if [ "$SKIP_WEB" = false ]; then
    print_section "Starting Web Server (Next.js)"
    cd "$ROOT_DIR/food_share_web"
    
    echo -e "${BLUE}Starting Next.js development server...${NC}"
    echo -e "${YELLOW}Web server will be available at: http://localhost:3001${NC}"
    echo -e "${YELLOW}Opening in new terminal tab...${NC}\n"
    
    # Start in new terminal based on OS
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        osascript -e "tell application \"Terminal\" to do script \"cd '$ROOT_DIR/food_share_web' && npm run dev\""
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux - try different terminal emulators
        if command -v gnome-terminal &> /dev/null; then
            gnome-terminal -- bash -c "cd '$ROOT_DIR/food_share_web' && npm run dev; exec bash"
        elif command -v xterm &> /dev/null; then
            xterm -e "cd '$ROOT_DIR/food_share_web' && npm run dev" &
        else
            print_error "No supported terminal found. Please run 'npm run dev' in food_share_web manually."
        fi
    else
        print_error "OS not supported for automatic terminal opening. Please run 'npm run dev' in food_share_web manually."
    fi
    
    print_success "Web server starting..."
else
    print_section "Skipping web server"
fi

# Start mobile server (Metro bundler)
if [ "$SKIP_MOBILE" = false ]; then
    print_section "Starting Mobile Server (React Native Metro)"
    cd "$ROOT_DIR/food_share"
    
    echo -e "${BLUE}Starting React Native Metro bundler...${NC}"
    echo -e "${YELLOW}Metro bundler will be available at: http://localhost:8081${NC}"
    echo -e "${YELLOW}Opening in new terminal tab...${NC}\n"
    
    # Start in new terminal based on OS
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        osascript -e "tell application \"Terminal\" to do script \"cd '$ROOT_DIR/food_share' && npm start\""
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux - try different terminal emulators
        if command -v gnome-terminal &> /dev/null; then
            gnome-terminal -- bash -c "cd '$ROOT_DIR/food_share' && npm start; exec bash"
        elif command -v xterm &> /dev/null; then
            xterm -e "cd '$ROOT_DIR/food_share' && npm start" &
        else
            print_error "No supported terminal found. Please run 'npm start' in food_share manually."
        fi
    else
        print_error "OS not supported for automatic terminal opening. Please run 'npm start' in food_share manually."
    fi
    
    print_success "Mobile server starting..."
else
    print_section "Skipping mobile server"
fi

# Summary
echo -e "\n${GREEN}╔══════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║              All Services Started Successfully           ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════════╝${NC}\n"

echo -e "${BLUE}Service URLs:${NC}"
if [ "$SKIP_BACKEND" = false ]; then
    echo -e "  ${GREEN}Backend API:${NC}    http://localhost:3000"
    echo -e "  ${GREEN}API Docs:${NC}       http://localhost:3000/api"
fi
if [ "$SKIP_WEB" = false ]; then
    echo -e "  ${GREEN}Web App:${NC}        http://localhost:3001"
fi
if [ "$SKIP_MOBILE" = false ]; then
    echo -e "  ${GREEN}Metro Bundler:${NC}  http://localhost:8081"
fi

echo -e "\n${YELLOW}Useful Commands:${NC}"
echo -e "  ${BLUE}View backend logs:${NC}      cd server && make backend-logs"
echo -e "  ${BLUE}Stop backend:${NC}           cd server && make dev-down"
echo -e "  ${BLUE}Restart backend:${NC}        cd server && make dev-restart"
echo -e "  ${BLUE}Database studio:${NC}        cd server && make studio"
echo -e "  ${BLUE}Run migrations:${NC}         cd server && make migrate"
echo -e "  ${BLUE}Seed database:${NC}          cd server && make seed"

echo -e "\n${YELLOW}To run mobile app on device/emulator:${NC}"
echo -e "  ${BLUE}iOS:${NC}     cd food_share && npm run ios"
echo -e "  ${BLUE}Android:${NC} cd food_share && npm run android"

echo -e "\n${GREEN}Happy coding! 🚀${NC}\n"
