#!/bin/sh
set -e

echo "Starting Cardinal Backend..."

# Ensure logs directory exists with proper permissions
echo "Ensuring logs directory exists..."
mkdir -p /app/logs
chmod 777 /app/logs

# Run database migrations
echo "Running database migrations..."
npm run migration:run || {
    echo "Warning: Migration failed or no pending migrations"
}

# Seed categories
echo "Seeding categories..."
npm run seed:categories || {
    echo "Warning: Seeding categories failed"
}

# Seed permissions
echo "Seeding permissions..."
npm run seed:permissions || {
    echo "Warning: Seeding permissions failed"
}

# Start the application
echo "Starting application..."
exec "$@"

