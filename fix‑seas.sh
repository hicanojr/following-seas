#!/usr/bin/env sh

# fix-seas.sh - Cron-based fix script for following-seas API routes

# Ensure we are running in the correct directory
cd /Users/hectorcano/Developer/following-seas

# Build the project
npm run build

# Test the project
npm run test

# Log the results
echo "fix-seas.sh completed successfully"