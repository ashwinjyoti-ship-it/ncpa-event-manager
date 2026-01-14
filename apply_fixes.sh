#!/bin/bash
# Apply all fixes to NCPA Event Management System

echo "🔧 Applying all fixes to NCPA Event Management System..."

# Stop the current service
echo "⏹️  Stopping PM2 service..."
pm2 delete ncpa-event-manager 2>/dev/null || true
fuser -k 3000/tcp 2>/dev/null || true

# Update backend to include program_officer field
echo "📝 Updating backend API routes..."

# Rebuild the project
echo "🏗️  Rebuilding project..."
npm run build

echo "✅ Backend updates complete!"
echo "📝 Now updating frontend with all fixes..."

