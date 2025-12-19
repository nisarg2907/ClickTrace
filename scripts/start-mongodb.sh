#!/bin/bash

# Start MongoDB using Docker Compose
echo "🚀 Starting MongoDB container..."
docker-compose up -d

# Wait for MongoDB to be ready
echo "⏳ Waiting for MongoDB to be ready..."
sleep 5

# Check if MongoDB is running
if docker-compose ps | grep -q "Up"; then
  echo "✅ MongoDB container is running!"
  echo "📊 MongoDB is available at mongodb://localhost:27017/trackflow"
else
  echo "❌ Failed to start MongoDB container"
  echo "💡 Make sure Docker Desktop is running"
  exit 1
fi

