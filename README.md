# Cardinal Education Backend API

A comprehensive NestJS-based backend API for managing educational assignments, students, tutors, parents, and related operations.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Authentication](#authentication)
- [API Endpoints](#api-endpoints)
- [Development](#development)
- [Docker](#docker)
- [Testing](#testing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v20.x or higher)
- **npm** (v9.x or higher) or **yarn**
- **PostgreSQL** (v12 or higher)
- **Git**

Optional:
- **Docker** and **Docker Compose** (for containerized deployment)

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd OB_backend
```

### 2. Install Dependencies

   ```bash
   npm install
   ```

If you're using AWS CodeArtifact, authenticate first:

```bash
npm install
```

### 3. Set Up Environment Variables

#### Option A: Decrypt Encrypted Environment File

```bash
./seal-env.sh decrypt "your-password"
```

This will decrypt `.env.enc` to `.env`.

#### Option B: Create Environment File Manually

Create a `.env` file in the root directory based on `.env.example`:

```bash
cp .env.example .env
```

Then update the following required environment variables:

```env
# Application
NODE_ENV=development
PORT=3000

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_db_username
DB_PASSWORD=your_db_password
DB_NAME=cardinal_edu
DB_SCHEMA=public
DB_LOGGING=false

# Database Connection Pooling
DB_POOL_MAX=5
DB_POOL_MIN=2
DB_POOL_IDLE_TIMEOUT=30000
DB_POOL_CONNECTION_TIMEOUT=2000
DB_POOL_QUERY_TIMEOUT=10000
DB_POOL_STATEMENT_TIMEOUT=30000

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
ACCESS_TOKEN_EXPIRE_TIME=24h

# API Security
API_SECRET_KEY=your-api-secret-key-change-in-production

# CORS Configuration
ALLOWED_ORIGINS=["http://localhost:3000","http://localhost:4200"]

# Email Configuration (SendGrid)
SENDGRID_API_KEY=your-sendgrid-api-key
SENDGRID_FROM_EMAIL=noreply@cardinaleducation.com
```

### 4. Set Up Database

Create a PostgreSQL database:

```sql
CREATE DATABASE cardinal_edu;
CREATE USER your_db_username WITH PASSWORD 'your_db_password';
GRANT ALL PRIVILEGES ON DATABASE cardinal_edu TO your_db_username;
```

### 5. Run Database Migrations

```bash
npm run migration:run
```

### 6. Seed Initial Data

```bash
npm run seed
```

This will seed:
- Roles (Admin, Tutor, Connect, Reader)
- Permissions
- Other initial data

### 7. Start Development Server

```bash
npm run start:dev
```

The application will be available at:
- **API Base URL:** `http://localhost:3000/api/cardinal-education-service/v1`
- **Swagger Documentation:** `http://localhost:3000/api/cardinal-education-service`
- **Health Check:** `http://localhost:3000/api/cardinal-education-service/v1/health`

## Database Setup

### Manual Setup

1. **Create Database:**
   ```sql
   CREATE DATABASE cardinal_edu;
   ```

2. **Create User:**
   ```sql
   CREATE USER cardinal_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE cardinal_edu TO cardinal_user;
   ```

3. **Run Migrations:**
   ```bash
   npm run migration:run
   ```

4. **Seed Data:**
   ```bash
   npm run seed
   ```

### Migration Commands

```bash
# Run pending migrations
npm run migration:run

# Revert last migration
npm run migration:revert

# Generate new migration
npm run migration:generate -- -n MigrationName

# Show migration status
npm run migration:show

# Create empty migration file
npm run migration:create -- -n MigrationName
```

## Running the Application

### Development Mode

   ```bash
   npm run start:dev
   ```

Features:
- Hot reload on file changes
- Detailed error messages
- Source maps enabled

### Production Mode

```bash
# Build the application
npm run build

# Start production server
npm run start:prod
```

### Debug Mode

```bash
npm run start:debug
```

## API Documentation

### Swagger UI

Once the application is running, access the interactive API documentation at:

```
http://localhost:3000/api/cardinal-education-service
```

The Swagger UI provides:
- Complete API endpoint documentation
- Request/response schemas
- Try-it-out functionality
- Authentication testing

## Authentication

The API uses a dual authentication system:

### 1. API Key Authentication (Required for all endpoints)

Include the API key in the request header:

```
apiSecretKey: your-api-secret-key
```

### 2. JWT Bearer Token (Required for most endpoints)

After login, include the JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Public Endpoints (No JWT Required)

The following endpoints don't require JWT authentication:

- `POST /api/cardinal-education-service/v1/user/login`
- `POST /api/cardinal-education-service/v1/user/logout`
- `POST /api/cardinal-education-service/v1/user/forgot-password`
- `POST /api/cardinal-education-service/v1/user/update-password`
- `POST /api/cardinal-education-service/v1/public/email/having-trouble`
- `GET /api/cardinal-education-service/v1/health`
- `GET /api/cardinal-education-service/v1/health/liveness`
- `GET /api/cardinal-education-service/v1/health/readiness`

### Login Flow

1. **Login:**
   ```bash
   POST /api/cardinal-education-service/v1/user/login
   Content-Type: application/json
   apiSecretKey: your-api-secret-key
   
   {
     "email": "user@example.com",
     "password": "password123"
   }
   ```

2. **Response:**
   ```json
   {
     "statusCode": 200,
     "data": {
       "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
       "user": {
         "id": "uuid",
         "email": "user@example.com",
         "roles": ["Admin"]
       }
     }
   }
   ```

3. **Use Token:**
   Include the `accessToken` in subsequent requests:
   ```
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

## Development

### Project Structure

```
OB_backend/
├── src/
│   ├── common/              # Shared utilities, guards, decorators
│   ├── modules/              # Feature modules
│   │   ├── users/           # User management
│   │   ├── assignments/     # Assignment management
│   │   ├── subjects/        # Subject management
│   │   ├── issues/          # Issue tracking
│   │   ├── categories/      # Category management
│   │   ├── permissions/     # RBAC system
│   │   ├── emails/          # Email management
│   │   ├── exports/         # Data export
│   │   └── health/          # Health checks
│   ├── database/
│   │   ├── migrations/      # Database migrations
│   │   └── seeds/           # Database seeds
│   └── main.ts              # Application entry point
├── resources/               # Configuration files
├── hooks/                   # Git hooks
└── pg_migration/            # PostgreSQL migration scripts
```

### Available Scripts

```bash
# Development
npm run start:dev          # Start development server with hot reload
npm run start:debug        # Start with debugging enabled

# Production
npm run build              # Build for production
npm run start:prod        # Start production server

# Database
npm run migration:run      # Run pending migrations
npm run migration:revert   # Revert last migration
npm run migration:generate # Generate new migration
npm run migration:show     # Show migration status
npm run seed               # Seed database

# Code Quality
npm run lint               # Run ESLint
npm run lint:strict        # Run strict ESLint
npm run format             # Format code with Prettier
npm run type-check         # TypeScript type checking
npm run type-check:strict  # Strict TypeScript checking

# Documentation
npm run doc                # Generate Compodoc documentation
```

### Code Style

The project uses:
- **ESLint** for linting
- **Prettier** for code formatting
- **TypeScript** strict mode (optional)

Run linting and formatting:

```bash
npm run lint
npm run format
```

### Git Hooks

Install git hooks before committing:

```bash
chmod +x hooks/commit-msg
chmod +x hooks/setup-hooks.sh
./hooks/setup-hooks.sh
```

Commit message format:
```
Feature : OCE-1234 : Added new functionality.
Bug : OCE-56789 : Fixed login issue.
Hotfix : OCE-10001 : Critical patch for API failure.
Update : OCE-1002 : Added some new fields.
```

## Docker

### Using Docker Compose (Recommended)

1. **Copy environment file:**
   ```bash
   cp .env.example .env
   ```

2. **Update environment variables in `.env`**

3. **Start services:**
   ```bash
   docker-compose up -d
   ```

4. **View logs:**
   ```bash
   docker-compose logs -f app
   ```

5. **Stop services:**
   ```bash
   docker-compose down
   ```

### Using Docker Only

1. **Build image:**
   ```bash
   docker build -t cardinal-backend:latest .
   ```

2. **Run container:**
   ```bash
   docker run -d \
     --name cardinal-backend \
     -p 3000:3000 \
     -e DB_HOST=your-db-host \
     -e DB_PORT=5432 \
     -e DB_USERNAME=your-username \
     -e DB_PASSWORD=your-password \
     -e DB_NAME=cardinal_edu \
     -e JWT_SECRET=your-jwt-secret \
     -e API_SECRET_KEY=your-api-key \
     cardinal-backend:latest
   ```

See [README.Docker.md](README.Docker.md) for detailed Docker documentation.

## Deployment

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong, unique values for `JWT_SECRET` and `API_SECRET_KEY`
- [ ] Configure proper `ALLOWED_ORIGINS` for CORS
- [ ] Set up SSL/TLS for database connections
- [ ] Configure proper database connection pooling
- [ ] Set up monitoring and logging
- [ ] Configure rate limiting appropriately
- [ ] Review and update environment variables
- [ ] Run database migrations
- [ ] Seed initial data if needed

### Environment Variables Encryption

Encrypt sensitive environment files:

```bash
# Encrypt
./seal-env.sh encrypt "your-password"

# Decrypt
./seal-env.sh decrypt "your-password"
```

## Features

### Health Check Endpoints

The application provides comprehensive health check endpoints:

- **Main Health Check:** `GET /api/cardinal-education-service/v1/health`
  - Checks database connectivity, memory usage, and disk space
  
- **Liveness Probe:** `GET /api/cardinal-education-service/v1/health/liveness`
  - Simple check to verify application is running
  
- **Readiness Probe:** `GET /api/cardinal-education-service/v1/health/readiness`
  - Checks if application is ready to serve traffic (database connectivity)

### API Rate Limiting

Global rate limiting is enabled to protect the API:
- **Default:** 100 requests per 60 seconds per IP
- Health check endpoints are exempt from rate limiting
- Returns `429 Too Many Requests` when limit exceeded

### Role-Based Access Control (RBAC)

The application implements a comprehensive RBAC system:
- **Roles:** Admin, Tutor, Student, Parent
- **Permissions:** Fine-grained permissions for each resource
- **Guards:** Permission and Role guards protect endpoints

### Pagination

Most list endpoints support pagination:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `sortBy`: Field to sort by
- `sortOrder`: `ASC` or `DESC`

### Search & Filtering

Many endpoints support:
- Text search across relevant fields
- Status filtering
- Date range filtering
- Custom query parameters

## Troubleshooting

### Common Issues

#### Database Connection Failed

**Error:** `❌ Failed to connect to database`

**Solutions:**
1. Verify database is running: `pg_isready -h localhost -p 5432`
2. Check database credentials in `.env`
3. Ensure database exists: `psql -U postgres -l`
4. Check firewall rules if using remote database

#### Migration Errors

**Error:** `Migration failed`

**Solutions:**
1. Check migration files are in `src/database/migrations/`
2. Verify database schema matches expected state
3. Try reverting and re-running: `npm run migration:revert && npm run migration:run`
4. Check migration logs for specific errors

#### Port Already in Use

**Error:** `EADDRINUSE: address already in use :::3000`

**Solutions:**
1. Find and kill process: `lsof -ti:3000 | xargs kill -9`
2. Change port in `.env`: `PORT=3001`
3. Use different port: `PORT=3001 npm run start:dev`

#### JWT Token Invalid

**Error:** `Invalid token` or `Token expired`

**Solutions:**
1. Verify `JWT_SECRET` matches between token generation and verification
2. Check token expiration: `ACCESS_TOKEN_EXPIRE_TIME`
3. Ensure token is included in `Authorization: Bearer <token>` header
4. Login again to get fresh token

#### API Key Authentication Failed

**Error:** `Invalid API key`

**Solutions:**
1. Verify `API_SECRET_KEY` in `.env` matches request header
2. Check header name: `apiSecretKey` (case-sensitive)
3. Ensure API key is included in all requests

### Getting Help

- Check application logs in `logs/` directory
- Review Swagger documentation at `/api/cardinal-education-service`
- Check health endpoints for system status
- Review error responses for detailed error messages

## License

UNLICENSED - Private project

## Support

For issues and questions, please contact the development team or create an issue in the repository.

---

**Last Updated:** 2026
