# Multi-stage Dockerfile for SENTINEL AI Unified Production Server
FROM node:22-bookworm-slim

# Install Python 3 for the Isolation Forest ML Anomaly Detection Engine
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install all dependencies (including build tools for frontend)
RUN npm install

# Copy application source code
COPY . .

# Build the frontend production bundle (Vite -> dist/)
RUN npm run build

# Expose default port
EXPOSE 3000

# Set environment
ENV NODE_ENV=production
ENV PORT=3000

# Start unified server
CMD ["npm", "start"]
