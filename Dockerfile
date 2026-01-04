# Stage 1: Build the application
FROM node:lts-alpine AS builder

# Security: Install security updates
RUN apk upgrade --no-cache

# Create app directory
WORKDIR /usr/src/app

# Security: Copy only necessary files for dependency installation
COPY package*.json ./
COPY prisma ./prisma/
COPY prisma.config.ts ./

# Security: Use npm ci for reproducible builds and install dependencies
# Using --ignore-scripts prevents arbitrary code execution during install
RUN npm ci --ignore-scripts

# Copy the rest of the application source code
COPY . .

# Generate prisma client
RUN npx prisma generate --config prisma.config.ts --no-hints

# Build the application
RUN npm run build

# Stage 2: Create the production image
FROM node:lts-alpine AS production

# Security: Install security updates and dumb-init for proper signal handling
RUN apk upgrade --no-cache && \
    apk add --no-cache dumb-init su-exec

# Security: Create non-root user and group
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001 -G nodejs

# Set working directory
WORKDIR /usr/src/app

# Security: Copy package files with proper ownership
COPY --chown=nestjs:nodejs package*.json ./
COPY --chown=nestjs:nodejs prisma.config.ts ./
COPY --chown=nestjs:nodejs prisma ./prisma/

# Security: Install only production dependencies
RUN npm ci --omit=dev --ignore-scripts && npm ci @faker-js/faker --no-save && \
    npm cache clean --force

# Generate Prisma Client in production stage
RUN npx prisma generate --config prisma.config.ts --no-hints

# Security: Copy built application with proper ownership from builder stage
COPY --from=builder --chown=nestjs:nodejs /usr/src/app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /usr/src/app/data ./data

# Security: Set environment to production
ENV NODE_ENV=production

# Security: Switch to non-root user
USER nestjs

# Expose the port the app runs on
EXPOSE 3000


# Security: Use dumb-init to handle signals properly and run as non-root
ENTRYPOINT ["dumb-init", "--"]

# Command to run the application
CMD ["node", "dist/main"]