# Database Migration Setup for Docker

This document explains how database migrations are handled in the Docker container.

## How It Works

When the Docker container starts, it automatically:

1. **Runs database migrations** using `npm run migration:run`
2. **Starts the application** after migrations complete

This ensures your database schema is always up-to-date when deploying new versions.

## Entrypoint Script

The `docker-entrypoint.sh` script handles the migration process:

```bash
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
```

## Environment Variables Required

Make sure these environment variables are set for migrations to work:

- `DB_HOST` - Database hostname
- `DB_PORT` - Database port (default: 5432)
- `DB_USERNAME` - Database username
- `DB_PASSWORD` - Database password
- `DB_NAME` - Database name
- `DB_SCHEMA` - Database schema (default: public)

## ECS/AWS Deployment

The task definition already includes these variables:
- As secrets from AWS Secrets Manager (credentials)
- As environment variables (configuration)

When ECS starts a new task:
1. Container starts
2. Migrations run automatically
3. Application starts
4. Health checks begin

## Manual Migration Commands

If you need to run migrations manually:

```bash
# Run migrations
docker exec cardinal-backend npm run migration:run

# Revert last migration
docker exec cardinal-backend npm run migration:revert

# Show migration status
docker exec cardinal-backend npm run migration:show

# Generate new migration
docker exec cardinal-backend npm run migration:generate -- -n MigrationName
```

## Testing Migrations Locally

```bash
# Build the image
docker build -t cardinal-backend .

# Run with environment variables
docker run -p 3000:3000 \
  -e DB_HOST=your-db-host \
  -e DB_PORT=5432 \
  -e DB_USERNAME=your-username \
  -e DB_PASSWORD=your-password \
  -e DB_NAME=cardinal_edu \
  -e DB_SCHEMA=public \
  cardinal-backend
```

You should see migration output in the logs:
```
Starting Cardinal Backend...
Running database migrations...
query: SELECT * FROM current_schema()
query: SELECT version();
query: SELECT * FROM "information_schema"."tables" WHERE "table_schema" = ...
...
0 migrations are already loaded in the database.
0 migrations were found in the source code.
0 migrations are new migrations must be executed.
Starting application...
```

## Migration Files Location

Migrations are located in:
```
src/database/migrations/
├── 1700000000000-InitialDatabaseSchema.ts
├── 1700000000001-AddCategoryTable.ts
└── ... (your migrations)
```

These files are copied into the Docker image at build time.

## Troubleshooting

### Migration Fails on Startup

If migrations fail, the container will still start (with a warning). Check:

1. **Database connectivity**:
   ```bash
   docker exec cardinal-backend node -e "require('pg').Client({
     host: process.env.DB_HOST,
     port: process.env.DB_PORT,
     user: process.env.DB_USERNAME,
     password: process.env.DB_PASSWORD,
     database: process.env.DB_NAME
   }).connect().then(() => console.log('Connected')).catch(console.error)"
   ```

2. **Environment variables**:
   ```bash
   docker exec cardinal-backend env | grep DB_
   ```

3. **Migration logs**:
   ```bash
   docker logs cardinal-backend
   ```

### Prevent Migrations on Startup

If you need to disable automatic migrations (not recommended for production):

1. Override the entrypoint:
   ```bash
   docker run -p 3000:3000 \
     --entrypoint "dumb-init" \
     cardinal-backend \
     -- node dist/main.js
   ```

2. Or modify `docker-entrypoint.sh` to skip migrations

## Best Practices

1. ✅ **Test migrations locally** before deploying
2. ✅ **Review migration SQL** to ensure it's safe
3. ✅ **Backup database** before running migrations in production
4. ✅ **Write reversible migrations** with proper `down()` methods
5. ✅ **Keep migrations small** and focused on one change
6. ✅ **Monitor migration execution** in logs during deployment

## ECS Deployment Flow

```
Push to GitHub
    ↓
GitHub Actions triggered
    ↓
Build Docker image
    ↓
Push to ECR
    ↓
Update ECS task definition
    ↓
ECS starts new tasks
    ↓
Container starts → Runs migrations → Starts app
    ↓
Health checks pass
    ↓
Old tasks terminated
    ↓
Deployment complete ✅
```

## Important Notes

- Migrations run **before** the application starts
- If migrations fail, the app still starts (to allow debugging)
- Each container instance runs migrations independently (use locking if needed)
- TypeORM automatically handles migration locking to prevent concurrent execution
- Zero-downtime deployments are possible with careful migration design

## Advanced: Zero-Downtime Migrations

For production deployments with zero downtime:

1. **Phase 1 - Add new columns** (backward compatible):
   - Deploy with migration that adds new columns
   - Old code ignores new columns
   - New code uses new columns

2. **Phase 2 - Migrate data** (if needed):
   - Run data migration script
   - Both old and new code work

3. **Phase 3 - Remove old columns** (after full rollout):
   - Deploy migration that removes old columns
   - Only after all instances are updated

This ensures rolling updates don't break during deployment.

