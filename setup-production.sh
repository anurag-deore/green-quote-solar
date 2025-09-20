#!/bin/bash

# Production Environment Setup Script
# This script sets up the production environment for Docker Compose

echo "🚀 Setting up production environment for Green Quote Solar..."

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from env.example..."
    cp env.example .env
    echo "✅ .env file created from env.example"
else
    echo "✅ .env file already exists"
fi

# Generate a secure NEXTAUTH_SECRET if not set
if ! grep -q "NEXTAUTH_SECRET=" .env || grep -q "your-super-secret-jwt-secret-key-change-this-in-production" .env; then
    echo "🔐 Generating secure NEXTAUTH_SECRET..."
    SECRET=$(openssl rand -base64 32)
    # Escape special characters for sed
    ESCAPED_SECRET=$(printf '%s\n' "$SECRET" | sed 's/[[\.*^$()+?{|]/\\&/g')
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s/NEXTAUTH_SECRET=.*/NEXTAUTH_SECRET=$ESCAPED_SECRET/" .env
    else
        # Linux
        sed -i "s/NEXTAUTH_SECRET=.*/NEXTAUTH_SECRET=$ESCAPED_SECRET/" .env
    fi
    echo "✅ NEXTAUTH_SECRET generated and updated in .env"
fi

# Generate a secure POSTGRES_PASSWORD if not set
if ! grep -q "POSTGRES_PASSWORD=" .env || grep -q "password" .env; then
    echo "🔐 Generating secure POSTGRES_PASSWORD..."
    DB_PASSWORD=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-25)
    # Escape special characters for sed
    ESCAPED_PASSWORD=$(printf '%s\n' "$DB_PASSWORD" | sed 's/[[\.*^$()+?{|]/\\&/g')
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        sed -i '' "s/POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$ESCAPED_PASSWORD/" .env
        # Update DATABASE_URL for Docker production (db:5432)
        sed -i '' "s|postgresql://postgres:.*@.*:5432|postgresql://postgres:$ESCAPED_PASSWORD@db:5432|" .env
    else
        # Linux
        sed -i "s/POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$ESCAPED_PASSWORD/" .env
        # Update DATABASE_URL for Docker production (db:5432)
        sed -i "s|postgresql://postgres:.*@.*:5432|postgresql://postgres:$ESCAPED_PASSWORD@db:5432|" .env
    fi
    echo "✅ POSTGRES_PASSWORD generated and updated in .env"
fi

echo ""
echo "🎉 Production environment setup complete!"
echo ""
echo "🚀 PRODUCTION DEPLOYMENT STEPS:"
echo ""
echo "Step 1: Start PostgreSQL database"
echo "  docker compose up --build db"
echo ""
echo "Step 2: Initialize and seed the database (run this in a new terminal)"
echo "  docker compose --profile init run --rm db-init"
echo ""
echo "Step 3: Start the Next.js application"
echo "  docker compose up --build app"
echo ""
echo "🔧 ALTERNATIVE: Start everything at once (if database already initialized)"
echo "  docker compose up --build"
echo ""
echo "🛑 To stop the production environment:"
echo "  docker compose down"
echo ""
echo "📝 Note: The correct sequence is:"
echo "  1. PostgreSQL starts and becomes healthy"
echo "  2. Database gets initialized with schema and seed data"
echo "  3. Next.js application starts and connects to the database"
echo ""
