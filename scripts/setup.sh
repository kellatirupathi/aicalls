#!/bin/bash

# ===========================================
# Voice AI Screening Platform Setup Script
# ===========================================

set -e

echo "🚀 Setting up Voice AI Screening Platform..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js >= 18.0.0"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version must be >= 18.0.0. Current version: v$NODE_VERSION"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm"
    exit 1
fi

echo "✅ npm version: $(npm -v)"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker is not installed. Some features may not work without Docker."
    read -p "Continue without Docker? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
    NO_DOCKER=true
else
    echo "✅ Docker version: $(docker -v)"
fi

# Check if Docker Compose is installed
if [ -z "$NO_DOCKER" ]; then
    if ! command -v docker-compose &> /dev/null; then
        echo "⚠️  Docker Compose is not installed. Trying docker compose..."
        if ! docker compose version &> /dev/null; then
            echo "❌ Neither docker-compose nor docker compose is available"
            exit 1
        fi
    else
        echo "✅ Docker Compose version: $(docker-compose -v)"
    fi
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npm run prisma:generate

# Create environment file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "✅ .env file created. Please edit it with your configuration."
fi

# Start Docker services if Docker is available
if [ -z "$NO_DOCKER" ]; then
    echo "🐳 Starting Docker services..."
    npm run docker:up
    
    # Wait for services to be ready
    echo "⏳ Waiting for services to start..."
    sleep 10
    
    # Check if MongoDB is ready
    echo "🔍 Checking MongoDB..."
    if ! docker ps | grep -q mongodb; then
        echo "❌ MongoDB container is not running"
        exit 1
    fi
    
    # Check if Redis is ready
    echo "🔍 Checking Redis..."
    if ! docker ps | grep -q redis; then
        echo "❌ Redis container is not running"
        exit 1
    fi
    
    echo "✅ Docker services are running"
fi

# Run database migrations
echo "🗃️  Running database migrations..."
npm run prisma:migrate

echo ""
echo "🎉 Setup complete!"
echo ""
echo "To start the development servers, run:"
echo "  npm run dev"
echo ""
echo "The application will be available at:"
echo "  Frontend: http://localhost:5173"
echo "  Backend:  http://localhost:3000"
echo ""
echo "Before using the application, make sure to:"
echo "1. Edit .env with your configuration"
echo "2. Configure telephony providers in Settings"
echo "3. Configure AI services in Settings"
echo "4. Add phone numbers in My Numbers"
