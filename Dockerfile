# CraveCart — full-stack (React + Hono/tRPC + MySQL) production image
FROM node:20-slim

WORKDIR /app

# Install dependencies first (better layer caching)
COPY package.json package-lock.json ./
RUN npm ci

# Copy source and build frontend + server bundle
COPY . .
RUN npm run build

EXPOSE 3000

# Serves the built app + API on port 3000
CMD ["npm", "start"]
