#!/bin/bash

# Run All API Tests
# Usage: ./run-all-tests.sh

echo "🚀 Starting Comprehensive API Testing..."
echo "======================================"

# Make all test files executable
chmod +x *.sh

# Run authentication tests first
echo "🔐 Running Authentication Tests..."
./auth-tests.sh
echo ""

# Run claims tests
echo "📋 Running Claims Tests..."
./claims-tests.sh
echo ""

# Run matching tests
echo "🎯 Running Matching Tests..."
./matching-tests.sh
echo ""

# Run gamification tests
echo "🎮 Running Gamification Tests..."
./gamification-tests.sh
echo ""

# Run admin tests
echo "👑 Running Admin Tests..."
./admin-tests.sh
echo ""

echo "🎉 All API tests completed!"
echo "=========================="
echo "Check the output above for any failed tests."
echo "All responses should show successful API calls with proper data structures."
