#!/bin/bash

# Set environment variables for development
export DATABASE_URL="postgresql://foodshare:password@localhost:5434/foodshare_db"
export JWT_SECRET="dev-jwt-secret-key"
export PORT=5000

# Start the development server
npm run start:dev 