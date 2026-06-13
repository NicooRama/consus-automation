
# Stage 1: Build
FROM node:18-alpine AS builder

RUN apk add --no-cache git python3 make g++

WORKDIR /app

ARG GITHUB_TOKEN
ARG BRANCH=master

RUN git clone --depth 1 --branch $BRANCH https://NicooRama:${GITHUB_TOKEN}@bitbucket.org/NicooRama/consus-automation.git .

# Build client
WORKDIR /app/client

RUN npm ci --legacy-peer-deps

ARG VITE_AUTHENTICATION_API
ENV VITE_AUTHENTICATION_API=$VITE_AUTHENTICATION_API

RUN npm run build

# Build server
WORKDIR /app/server

RUN npm config set strict-ssl false
ENV MONGOMS_DISABLE_POSTINSTALL=1
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
RUN npm ci --force

RUN npm run build

# Stage 2: Production
# Debian-based image is required: Playwright's downloaded browser binaries
# rely on glibc and are not supported on Alpine (musl).
FROM node:18-bookworm-slim AS production

WORKDIR /app

# Install server production dependencies only
COPY --from=builder /app/server/package.json /app/server/package-lock.json ./server/
RUN cd server && npm config set strict-ssl false && \
    MONGOMS_DISABLE_POSTINSTALL=1 \
    npm ci --omit=dev

# Download the Chromium browser used by playwright.helpers.ts, along with
# its OS-level dependencies
RUN cd server && npx playwright install --with-deps chromium

# Copy compiled server
COPY --from=builder /app/server/dist ./server/dist

# Copy compiled client (served statically by the server)
COPY --from=builder /app/client/build ./client/build

WORKDIR /app/server

ENV NODE_ENV=production

EXPOSE 8080

CMD ["node", "dist/app.js"]
