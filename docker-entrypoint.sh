#!/bin/sh
set -e

echo "Starting Cardinal Backend..."

# Run database migrations
echo "Running database migrations..."
npm run migration:run || {
    echo "Warning: Migration failed or no pending migrations"
}

# Start the application
echo "Starting application..."
exec "$@"

