# Development Dockerfile
FROM node:20-alpine3.22

# Install build dependencies and dumb-init for proper signal handling
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    git \
    dumb-init

# Set working directory
WORKDIR /app

# Create logs directory with proper permissions
RUN mkdir -p /app/logs && chmod 777 /app/logs

# Copy package files
COPY package*.json ./

# Install all dependencies (including dev dependencies for development)
# Using npm install with --legacy-peer-deps to handle peer dependency conflicts
RUN npm install --legacy-peer-deps

# Copy source code and configuration files
COPY . .

# Make entrypoint script executable
RUN chmod +x docker-entrypoint.sh

# Create documentation directory if it will be used
RUN mkdir -p documentation

# Expose the application port
EXPOSE 5000

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--", "./docker-entrypoint.sh"]

# Start the application in production mode (build happens first)
CMD ["npm", "run", "start"]
