# Build stage
FROM node:20-alpine AS build
WORKDIR /app

COPY shared/ ./shared/
COPY client/package*.json ./client/
WORKDIR /app/client
RUN npm ci

COPY client/ .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/client/dist /usr/share/nginx/html
COPY client/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
