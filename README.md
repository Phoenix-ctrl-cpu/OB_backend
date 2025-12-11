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
- **AWS CLI** (if using AWS CodeArtifact for private packages)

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
npm run login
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
- Roles (Admin, Tutor, Student, Parent)
- Permissions
- Categories
- Other initial data

### 7. Start Development Server

```bash
npm run start:dev
```

The application will be available at:
- **API Base URL:** `http://localhost:3000/api/cardinal-education-service/v1`
- **Swagger Documentation:** `http://localhost:3000/api/cardinal-education-service`
- **Health Check:** `http://localhost:3000/api/cardinal-education-service/v1/health`

## Configuration

### Environment Variables Reference

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NODE_ENV` | Environment mode (development/production) | Yes | - |
| `PORT` | Application port | Yes | 3000 |
| `DB_HOST` | PostgreSQL host | Yes | - |
| `DB_PORT` | PostgreSQL port | Yes | 5432 |
| `DB_USERNAME` | Database username | Yes | - |
| `DB_PASSWORD` | Database password | Yes | - |
| `DB_NAME` | Database name | Yes | - |
| `DB_SCHEMA` | Database schema | No | public |
| `DB_LOGGING` | Enable SQL query logging | No | false |
| `JWT_SECRET` | Secret key for JWT tokens | Yes | - |
| `ACCESS_TOKEN_EXPIRE_TIME` | JWT token expiration time | Yes | 24h |
| `API_SECRET_KEY` | API key for authentication | Yes | - |
| `ALLOWED_ORIGINS` | JSON array of allowed CORS origins | No | [] |
| `SENDGRID_API_KEY` | SendGrid API key for emails | No | - |
| `SENDGRID_FROM_EMAIL` | Default sender email address | No | - |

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

### Compodoc Documentation

Generate and view TypeScript documentation:

```bash
npm run doc
```

Access at: `http://localhost:3000/api/compodoc/`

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

## API Endpoints

All endpoints are prefixed with: `/api/cardinal-education-service/v1`

### Health Check

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/health` | Comprehensive health check | No |
| GET | `/health/liveness` | Liveness probe | No |
| GET | `/health/readiness` | Readiness probe | No |

### User Management

| Method | Endpoint | Description | Permission Required |
|--------|----------|-------------|-------------------|
| POST | `/user` | Create user with details | `user:create` |
| GET | `/user` | Get all users (paginated) | `user:list` |
| GET | `/user/:id` | Get user by ID | `user:read` |
| POST | `/user/update/:id` | Update user | `user:update` |
| DELETE | `/user/:id` | Delete user | `user:delete` |
| POST | `/user/login` | User login | - |
| POST | `/user/logout` | User logout | - |
| POST | `/user/forgot-password` | Request password reset | - |
| POST | `/user/update-password` | Update password | - |
| POST | `/user/reset-password` | Reset password with token | - |
| POST | `/user/admin-reset-password` | Admin reset password | `user:update` |
| POST | `/user/update-status/:id` | Update user status | `user:update` |
| GET | `/user/tutors/list` | Get all tutors | `user:list` |
| GET | `/user/global-search` | Global search across entities | `global-search:list` |

### Student Management

| Method | Endpoint | Description | Permission Required |
|--------|----------|-------------|-------------------|
| POST | `/students` | Create student | `student:create` |
| GET | `/students` | Get all students (paginated) | `student:list` |
| GET | `/students/:id` | Get student by ID | `student:read` |
| PUT | `/students/:id` | Update student | `student:update` |
| DELETE | `/students/:id` | Delete student | `student:delete` |
| GET | `/students/email/:email` | Get student by email | `student:read` |
| POST | `/students/:studentId/parents` | Assign parent to student | `student:update` |
| POST | `/students/:studentId/parents/v1` | Assign multiple parents | `student:update` |
| DELETE | `/students/:studentId/parents/:parentId` | Remove parent from student | `student:update` |
| GET | `/students/:studentId/parents` | Get parents by student ID | `student:read` |
| GET | `/students/parent/:parentId` | Get students by parent ID | `student:read` |
| GET | `/students/relationships` | Get all student-parent relationships | `student:read` |
| GET | `/students/with-parents` | Get students with parents | `student:read` |

### Parent Management

| Method | Endpoint | Description | Permission Required |
|--------|----------|-------------|-------------------|
| POST | `/parents` | Create parent | `parent:create` |
| GET | `/parents` | Get all parents (paginated) | `parent:list` |
| GET | `/parents/:id` | Get parent by ID | `parent:read` |
| PUT | `/parents/:id` | Update parent | `parent:update` |
| DELETE | `/parents/:id` | Delete parent | `parent:delete` |
| GET | `/parents/email/:email` | Get parent by email | `parent:read` |
| GET | `/parents/:id/with-students` | Get parent with students | `parent:read` |

### Assignment Management

| Method | Endpoint | Description | Permission Required |
|--------|----------|-------------|-------------------|
| POST | `/assignment` | Create assignment | `assignment:create` |
| GET | `/assignment` | Get all assignments (paginated) | `assignment:list` |
| GET | `/assignment/:id` | Get assignment by ID | `assignment:read` |
| POST | `/assignment/update/:id` | Update assignment | `assignment:update` |
| DELETE | `/assignment/:id` | Delete assignment | `assignment:delete` |
| GET | `/assignment/tutor/:tutorId` | Get assignments by tutor ID | `assignment:read` |
| GET | `/assignment/tutor/:tutorId/specific` | Get specific tutor assignments | `assignment:read` |
| GET | `/assignment/status/:status` | Get assignments by status | `assignment:read` |
| POST | `/assignment/:id/toggle-status` | Toggle assignment status | `assignment:update` |
| GET | `/assignment/:id/with-students-parents` | Get assignment with students and parents | `assignment:read` |

### Assignment Student Management

| Method | Endpoint | Description | Permission Required |
|--------|----------|-------------|-------------------|
| POST | `/assignment/:assignmentId/student` | Add student to assignment | `assignment:update` |
| POST | `/assignment/student/update/:id` | Update assignment student | `assignment:update` |
| DELETE | `/assignment/:assignmentId/student/:studentId` | Remove student from assignment | `assignment:update` |
| GET | `/assignment/student` | Get all assignment students | `assignment:read` |
| GET | `/assignment/student/:id` | Get assignment student by ID | `assignment:read` |
| GET | `/assignment/:assignmentId/students` | Get students by assignment ID | `assignment:read` |
| GET | `/assignment/student/:studentId/assignments` | Get assignments by student ID | `assignment:read` |

### Assignment Subject Management

| Method | Endpoint | Description | Permission Required |
|--------|----------|-------------|-------------------|
| POST | `/assignment/:assignmentId/subject` | Add subject to assignment | `assignment:update` |
| POST | `/assignment/subject/update/:id` | Update assignment subject | `assignment:update` |
| DELETE | `/assignment/:assignmentId/subject/:subjectId` | Remove subject from assignment | `assignment:update` |
| GET | `/assignment/subject` | Get all assignment subjects | `assignment:read` |
| GET | `/assignment/subject/:id` | Get assignment subject by ID | `assignment:read` |
| GET | `/assignment/:assignmentId/subjects` | Get subjects by assignment ID | `assignment:read` |
| GET | `/assignment/subject/:subjectId/assignments` | Get assignments by subject ID | `assignment:read` |

### Assignment Session Management

| Method | Endpoint | Description | Permission Required |
|--------|----------|-------------|-------------------|
| POST | `/assignment-session` | Create assignment session | `session:create` |
| GET | `/assignment-session/my-sessions` | Get my sessions (paginated) | `session:read` |
| GET | `/assignment-session/:id` | Get session by ID | `session:read` |
| PATCH | `/assignment-session/:id` | Update assignment session | `session:update` |
| DELETE | `/assignment-session/:id` | Delete assignment session | `session:delete` |
| GET | `/assignment-session/assignment/:assignmentId` | Get sessions by assignment ID | `session:read` |
| GET | `/assignment-session/:id/version-history` | Get session version history | `session:read` |

### Subject Management

| Method | Endpoint | Description | Permission Required |
|--------|----------|-------------|-------------------|
| POST | `/subject` | Create subject | `subject:create` |
| GET | `/subject` | Get all subjects (paginated) | `subject:list` |
| GET | `/subject/:id` | Get subject by ID | `subject:read` |
| POST | `/subject/update/:id` | Update subject | `subject:update` |
| DELETE | `/subject/:id` | Delete subject | `subject:delete` |

### Tutor Subject Management

| Method | Endpoint | Description | Permission Required |
|--------|----------|-------------|-------------------|
| POST | `/subject/tutor/assign` | Assign subject to tutor | `subject:update` |
| DELETE | `/subject/tutor/:tutorId/subject/:subjectId` | Remove subject from tutor | `subject:update` |
| GET | `/subject/:subjectId/tutors` | Get tutors by subject ID | `subject:read` |
| GET | `/subject/tutor/:tutorId` | Get subjects by tutor ID | `subject:read` |
| GET | `/subject/tutor/assignments` | Get all tutor-subject assignments | `subject:read` |

### Student Subject Management

| Method | Endpoint | Description | Permission Required |
|--------|----------|-------------|-------------------|
| POST | `/subject/student/update` | Update student subjects | `subject:update` |
| GET | `/subject/:subjectId/students` | Get students by subject ID | `subject:read` |
| GET | `/subject/student/:studentId` | Get subjects by student ID | `subject:read` |
| GET | `/subject/student/assignments` | Get all student-subject assignments | `subject:read` |

### Issue Management

| Method | Endpoint | Description | Permission Required |
|--------|----------|-------------|-------------------|
| POST | `/issue` | Create issue | `issue:create` |
| GET | `/issue` | Get all issues (paginated) | `issue:list` |
| GET | `/issue/:id` | Get issue by ID | `issue:read` |
| POST | `/issue/update/:id` | Update issue | `issue:update` |
| DELETE | `/issue/:id` | Delete issue | `issue:delete` |
| GET | `/issue/category/:categoryId` | Get issues by category ID | `issue:read` |
| GET | `/issue/student/:studentId` | Get issues by student ID | `issue:read` |
| GET | `/issue/:issueId/students` | Get students by issue ID | `issue:read` |
| POST | `/issue/:issueId/students/update` | Update student issues | `issue:update` |

### Category Management

| Method | Endpoint | Description | Permission Required |
|--------|----------|-------------|-------------------|
| GET | `/categories` | Get all categories | - |

### Email Management

| Method | Endpoint | Description | Permission Required |
|--------|----------|-------------|-------------------|
| POST | `/email` | Create email | `email:create` |
| GET | `/email` | Get all emails (paginated, filtered) | `email:list` |
| GET | `/email/:id` | Get email by ID | `email:read` |
| POST | `/email/update/:id` | Update email | `email:update` |
| DELETE | `/email/:id` | Delete email | `email:delete` |
| POST | `/public/email/having-trouble` | Submit "having trouble" form | - |

### Export Management

| Method | Endpoint | Description | Permission Required |
|--------|----------|-------------|-------------------|
| GET | `/exports/sessions` | Export sessions to CSV | `export:sessions` |
| GET | `/exports/students` | Export students to CSV | `export:clients` |

### User Details

| Method | Endpoint | Description | Permission Required |
|--------|----------|-------------|-------------------|
| GET | `/user-details/user/:userId` | Get user details by user ID | - |

### Permission & Role Management (Admin Only)

| Method | Endpoint | Description | Role Required |
|--------|----------|-------------|---------------|
| POST | `/permissions/roles` | Create role | Admin |
| GET | `/permissions/roles` | Get all roles | Admin |
| GET | `/permissions/roles/:id` | Get role by ID | Admin |
| PUT | `/permissions/roles/:id` | Update role | Admin |
| DELETE | `/permissions/roles/:id` | Delete role | Admin |
| POST | `/permissions` | Create permission | Admin |
| GET | `/permissions` | Get all permissions | Admin |
| GET | `/permissions/:id` | Get permission by ID | Admin |
| PUT | `/permissions/:id` | Update permission | Admin |
| DELETE | `/permissions/:id` | Delete permission | Admin |
| POST | `/permissions/roles/:roleId/permissions` | Assign permissions to role | Admin |
| DELETE | `/permissions/roles/:roleId/permissions/:permissionId` | Remove permission from role | Admin |
| GET | `/permissions/roles/:roleId/permissions` | Get permissions by role | Admin |
| POST | `/permissions/users/:userId/roles` | Assign role to user | Admin |
| DELETE | `/permissions/users/:userId/roles/:roleId` | Remove role from user | Admin |
| GET | `/permissions/users/:userId/roles` | Get roles by user | Admin |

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

# Testing
npm run test               # Run tests
npm run test:watch         # Run tests in watch mode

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

## Testing

### Run Tests

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test -- --coverage
```

### Test Structure

Tests are located alongside source files with `.spec.ts` extension:

```
src/
├── modules/
│   └── users/
│       ├── user.service.ts
│       └── user.service.spec.ts
```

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

**Last Updated:** 2024
