# Dockerfile.dev
FROM node:22-alpine

# Install bash, ts-node-dev, and postgresql-client globally
RUN apk add --no-cache bash postgresql-client && npm install -g ts-node-dev

WORKDIR /app

# Copy dependency files and install
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci && npm cache clean --force

# Copy the rest of the application
COPY . .

# Copy and set permissions for wait-for.sh
COPY scripts/wait-for.sh ./scripts/wait-for.sh
RUN chmod +x ./scripts/wait-for.sh

# Generate Prisma client
RUN npx prisma generate

EXPOSE 5500

# Use wait-for to delay start until Postgres is ready
CMD ["./scripts/wait-for.sh", "host.docker.internal", "ts-node-dev", "--respawn", "--transpile-only", "src/main.ts"]
