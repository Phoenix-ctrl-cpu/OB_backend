# Docker Setup for Cardinal Education Backend

This document provides instructions for building and running the Cardinal Education Backend application using Docker.

## Prerequisites

- Docker Engine 20.10.0 or higher
- Docker Compose 1.29.0 or higher (optional, for docker-compose setup)

## Quick Start

### Option 1: Using Docker Compose (Recommended)

1. **Copy the environment file:**
   ```bash
   cp .env.example .env
   ```

2. **Update environment variables in `.env` file with your configuration**

3. **Start the application with PostgreSQL:**
   ```bash
   docker-compose up -d
   ```

4. **View logs:**
   ```bash
   docker-compose logs -f app
   ```

5. **Stop the application:**
   ```bash
   docker-compose down
   ```

### Option 2: Using Docker Only

1. **Build the image:**
   ```bash
   docker build -t cardinal-backend:latest .
   ```

2. **Run the container:**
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

## Application Endpoints

Once running, the application will be available at:

- **API Base URL:** `http://localhost:3000/api/cardinal-education-service/v1`
- **Swagger Documentation:** `http://localhost:3000/api/cardinal-education-service`
- **Health Check:** `http://localhost:3000/api/cardinal-education-service/v1/health`

## Database Migrations

To run database migrations in the container:

```bash
# Using docker-compose
docker-compose exec app npm run migration:run

# Using docker
docker exec cardinal-backend npm run migration:run
```

## Seeding Data

To seed the database:

```bash
# Seed roles
docker-compose exec app npm run seed:roles

# Seed categories
docker-compose exec app npm run seed:categories

# Seed permissions
docker-compose exec app npm run seed:permissions
```

## Development

### Building for Development

You can create a development Dockerfile that includes hot-reload:

```dockerfile
  FROM node:20.2.3-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 3000

CMD ["npm", "run", "start:dev"]
```

### Development with Docker Compose

Create a `docker-compose.dev.yml`:

```yaml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile.dev
    volumes:
      - .:/app
      - /app/node_modules
    environment:
      NODE_ENV: development
```

Run with:
```bash
docker-compose -f docker-compose.dev.yml up
```

## Multi-Stage Build

The production Dockerfile uses multi-stage builds for optimization:

- **Stage 1 (builder):** Installs dependencies and builds the TypeScript application
- **Stage 2 (production):** Creates a minimal runtime image with only production dependencies

## Security Features

The Docker setup includes several security best practices:

1. **Non-root user:** Application runs as user `nestjs` (UID 1001)
2. **Minimal base image:** Uses Alpine Linux for smaller attack surface
3. **dumb-init:** Properly handles signals and zombie processes
4. **Health checks:** Monitors application health
5. **Multi-stage build:** Separates build and runtime environments

## Environment Variables

Key environment variables (see `.env.example` for full list):

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | production |
| `PORT` | Application port | 3000 |
| `DB_HOST` | Database host | localhost |
| `DB_PORT` | Database port | 5432 |
| `DB_USERNAME` | Database user | cardinal |
| `DB_PASSWORD` | Database password | - |
| `DB_NAME` | Database name | cardinal_edu |
| `JWT_SECRET` | JWT secret key | - |
| `API_SECRET_KEY` | API authentication key | - |

## Troubleshooting

### Container won't start

Check logs:
```bash
docker logs cardinal-backend
# or
docker-compose logs app
```

### Database connection issues

Ensure PostgreSQL is running and accessible:
```bash
docker-compose ps
docker-compose exec postgres pg_isready
```

### Permission issues

If you encounter permission errors, ensure the application user has proper permissions:
```bash
docker-compose exec app ls -la
```

## Production Deployment

For production deployment, consider:

1. **Use external PostgreSQL** instead of containerized database
2. **Configure proper secrets management** (AWS Secrets Manager, Azure Key Vault, etc.)
3. **Set up proper logging** (CloudWatch, ELK Stack, etc.)
4. **Configure reverse proxy** (Nginx, Traefik, etc.)
5. **Enable SSL/TLS** termination
6. **Set up monitoring** (Prometheus, Grafana, etc.)
7. **Configure auto-scaling** based on load

### Example Production Docker Command

```bash
docker run -d \
  --name cardinal-backend \
  --restart unless-stopped \
  -p 3000:3000 \
  -e NODE_ENV=production \
  -e DB_HOST=prod-db.example.com \
  -e DB_PORT=5432 \
  -e DB_USERNAME=prod_user \
  -e DB_PASSWORD=secure_password \
  -e DB_NAME=cardinal_edu \
  -e JWT_SECRET=very_secure_jwt_secret \
  -e API_SECRET_KEY=very_secure_api_key \
  -e SENDGRID_API_KEY=your_sendgrid_key \
  -e SENDGRID_FROM_EMAIL=noreply@yourdomain.com \
  --health-cmd="node -e \"require('http').get('http://localhost:3000/api/cardinal-education-service/v1/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})\"" \
  --health-interval=30s \
  --health-timeout=3s \
  --health-retries=3 \
  cardinal-backend:latest
```

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Build and Push Docker Image

on:
  push:
    branches: [ main, develop ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Build Docker image
        run: docker build -t cardinal-backend:${{ github.sha }} .
      
      - name: Run tests
        run: docker run cardinal-backend:${{ github.sha }} npm test
      
      - name: Push to registry
        run: |
          echo ${{ secrets.DOCKER_PASSWORD }} | docker login -u ${{ secrets.DOCKER_USERNAME }} --password-stdin
          docker push cardinal-backend:${{ github.sha }}
```

## Support

For issues or questions, please contact the development team or create an issue in the repository.

