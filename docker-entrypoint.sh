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

# Seeding
echo "Seeding..."
npm run seed || {
    echo "Warning: Seeding failed"
}

# Start the application
echo "Starting application..."
exec "$@"

