#!/bin/bash

# FoodShare Network - Stop Script
# This script stops all running services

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
echo -e "${BLUE}║         FoodShare Network - Stop Script                  ║${NC}"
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

# Stop backend Docker containers
print_section "Stopping Backend Server"
cd "$ROOT_DIR/server"
if docker ps | grep -q "foodshare.*backend"; then
    make dev-down
    print_success "Backend server stopped"
else
    echo -e "${YELLOW}Backend is not running${NC}"
fi

# Stop web server (Next.js)
print_section "Stopping Web Server"
WEB_PID=$(lsof -ti:3001 2>/dev/null || true)
if [ -n "$WEB_PID" ]; then
    kill $WEB_PID 2>/dev/null || true
    print_success "Web server stopped"
else
    echo -e "${YELLOW}Web server is not running on port 3001${NC}"
fi

# Stop mobile server (Metro bundler)
print_section "Stopping Mobile Server"
METRO_PID=$(lsof -ti:8081 2>/dev/null || true)
if [ -n "$METRO_PID" ]; then
    kill $METRO_PID 2>/dev/null || true
    print_success "Metro bundler stopped"
else
    echo -e "${YELLOW}Metro bundler is not running on port 8081${NC}"
fi

echo -e "\n${GREEN}╔══════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║              All Services Stopped                        ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════════╝${NC}\n"

echo -e "${YELLOW}Note:${NC} If any services are still running in separate terminals,"
echo -e "please close those terminals or press ${BLUE}Ctrl+C${NC} in them.\n"
