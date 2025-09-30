#!/bin/bash

# FoodShare Network - Setup Script (Install Dependencies Only)
# This script only installs dependencies without starting services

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
echo -e "${BLUE}║         FoodShare Network - Setup Script                ║${NC}"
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

# Note about server
echo -e "\n${YELLOW}Note:${NC} Server dependencies are managed by Docker."
echo -e "They will be installed automatically when you run the backend."

print_success "\nAll dependencies installed successfully!"

echo -e "\n${GREEN}╔══════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║              Setup Complete!                             ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════════╝${NC}\n"

echo -e "${YELLOW}Next Steps:${NC}"
echo -e "  1. Run ${BLUE}./run.sh${NC} to start all services"
echo -e "  2. Or run ${BLUE}./setup-and-run.sh${NC} to setup and start everything"
echo -e "  3. Or start services individually:"
echo -e "     ${BLUE}Backend:${NC}  cd server && make dev"
echo -e "     ${BLUE}Web:${NC}      cd food_share_web && npm run dev"
echo -e "     ${BLUE}Mobile:${NC}   cd food_share && npm start"

echo -e "\n${GREEN}Happy coding! 🚀${NC}\n"
