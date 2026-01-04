# Stage 1: Build the application
FROM node:lts-alpine AS builder

WORKDIR /usr/src/app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install --ignore-scripts

# Copy the rest of the application source code
COPY . .

# Generate prisma client
RUN npx prisma generate --config prisma.config.ts --no-hints

# Build the application
RUN npm run build

# Stage 2: Create the production image
FROM node:lts-alpine

WORKDIR /usr/src/app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install only production dependencies
RUN npm install --omit=dev --ignore-scripts
RUN npm i @faker-js/faker

# Copy the built application from the builder stage
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/prisma ./prisma
COPY --from=builder /usr/src/app/data ./data
COPY --from=builder /usr/src/app/prisma.config.ts ./


# Expose the port the app runs on
EXPOSE 3000

# Command to run the application
CMD ["node", "dist/main"]
