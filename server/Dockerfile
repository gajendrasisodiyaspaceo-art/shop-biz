FROM node:20-alpine AS base
WORKDIR /app

# Copy shared dependencies
COPY shared/ ./shared/

# Copy server files
COPY server/package*.json ./server/
WORKDIR /app/server
RUN npm ci --omit=dev

COPY server/ .

EXPOSE 5001
CMD ["node", "app.js"]
