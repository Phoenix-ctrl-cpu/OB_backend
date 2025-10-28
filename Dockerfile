# Stage 1: Build Stage
FROM node:20-alpine3.22 AS builder

# Install build dependencies
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    git

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including dev dependencies for build)
# Using npm install with --legacy-peer-deps to handle peer dependency conflicts
RUN npm install --legacy-peer-deps

# Copy source code and configuration files
COPY . .

# Build the application
RUN npm run build

# Stage 2: Production Stage
FROM node:20-alpine3.22 AS production

# Install dumb-init for proper signal handling  
RUN apk add --no-cache dumb-init

# Create app user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

# Set working directory
WORKDIR /app

#logs directory
RUN mkdir -p /app/logs && chmod 777 /app/logs

#tsconfig-paths
RUN npm install tsconfig-paths

# Copy built application from builder stage
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/package*.json ./
COPY --from=builder --chown=nestjs:nodejs /app/tsconfig*.json ./
COPY --from=builder --chown=nestjs:nodejs /app/resources ./resources
COPY --from=builder --chown=nestjs:nodejs /app/message ./message
COPY --from=builder --chown=nestjs:nodejs /app/src/database ./src/database

# Copy entrypoint script
COPY --chown=nestjs:nodejs docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

# Create documentation directory if it will be used
RUN mkdir -p documentation && chown nestjs:nodejs documentation

# Switch to non-root user
USER nestjs

# Expose the application port
EXPOSE 3000

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--", "/usr/local/bin/docker-entrypoint.sh"]

# Start the application
CMD ["node", "dist/main.js"]

