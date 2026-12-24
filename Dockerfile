# EmailPro AI Full Stack Production Dockerfile
FROM node:22-alpine AS builder

WORKDIR /app

# Copy root and subfolder package configurations
COPY package*.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/

# Install dependencies
RUN npm run setup

# Copy application source code
COPY . .

# Build Client static assets
RUN npm --prefix client run build

# Expose API Port
EXPOSE 5000

ENV NODE_ENV=production

CMD ["node", "server/server.js"]
