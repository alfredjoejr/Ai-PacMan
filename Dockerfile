# Step 1: Use official Python + Node.js image
FROM python:3.10-slim AS base

# Install Node.js 20 & build essentials
RUN apt-get update && apt-get install -y \
    curl \
    gnupg \
    build-essential \
    && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y nodejs \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Step 2: Install Node.js dependencies
COPY package.json package-lock.json* ./
RUN npm install

# Step 3: Copy source code
COPY . .

# Step 4: Build Vite production frontend
RUN npm run build

# Step 5: Expose application port
EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000

# Step 6: Start Express + Python AI Server
CMD ["npm", "start"]
