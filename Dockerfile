# ─── Stage 1: Build ──────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

# Copy package files first for layer caching
COPY package*.json ./
RUN npm install --no-audit --no-fund --prefer-offline

# Copy source and build
COPY . .
RUN npm run build:prod

# ─── Stage 2: Serve ──────────────────────────────────────────
FROM nginx:1.25-alpine
WORKDIR /usr/share/nginx/html

# Remove default nginx files
RUN rm -rf ./*

# Copy built Angular app
COPY --from=builder /app/dist/cinemax-frontend .

# Copy custom Nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Non-root user
RUN addgroup -S cinemax && adduser -S cinemax -G cinemax \
    && chown -R cinemax:cinemax /usr/share/nginx/html \
    && chown -R cinemax:cinemax /var/cache/nginx \
    && chown -R cinemax:cinemax /var/log/nginx \
    && touch /var/run/nginx.pid \
    && chown cinemax:cinemax /var/run/nginx.pid

USER cinemax

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
