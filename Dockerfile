
# Stage 0: Source
# El clone vive en su propio stage para que `builder` y `mcp-builder` sean ramas
# hermanas. Si `mcp-builder` copiara desde `builder`, BuildKit tendria que
# materializar todo el stage de client+server para construir el MCP, y
# `--target mcp` dejaria de ser un build barato.
FROM node:18-alpine AS source

RUN apk add --no-cache git

WORKDIR /app

ARG GITHUB_TOKEN
ARG BRANCH=master

RUN git clone --depth 1 --branch $BRANCH https://NicooRama:${GITHUB_TOKEN}@bitbucket.org/NicooRama/consus-automation.git .

# Stage 1: Build client + server
# Node 22: el client usa Vite 8 / rolldown, que piden node ^20.19 || >=22.12.
# Con node 18 `vite build` revienta al cargar el config. El runtime (stage
# production) sigue en 18 porque solo corre el server compilado.
FROM node:22-alpine AS builder

RUN apk add --no-cache git python3 make g++

WORKDIR /app

COPY --from=source /app /app

# Build client
WORKDIR /app/client

RUN npm ci --legacy-peer-deps

RUN npm run build

# Build server
WORKDIR /app/server

RUN npm config set strict-ssl false
ENV MONGOMS_DISABLE_POSTINSTALL=1
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
RUN npm ci --force

RUN npm run build

# Stage 2: Build MCP
# Toolchain propio (node 20 + TS 5): el MCP SDK solo exporta subpaths a traves
# de un `exports` map y necesita moduleResolution nodenext, incompatible con el
# tsconfig commonjs del server.
FROM node:20-alpine AS mcp-builder

WORKDIR /app/mcp

COPY --from=source /app/mcp/package.json /app/mcp/package-lock.json ./
RUN npm ci

COPY --from=source /app/mcp/tsconfig.json ./
COPY --from=source /app/mcp/src ./src
RUN npm run build

# Stage 3: MCP production
FROM node:20-alpine AS mcp

WORKDIR /app/mcp

COPY --from=mcp-builder /app/mcp/package.json /app/mcp/package-lock.json ./
RUN npm ci --omit=dev

COPY --from=mcp-builder /app/mcp/dist ./dist

ENV NODE_ENV=production
ENV MCP_TRANSPORT=http
ENV MCP_PORT=8081

EXPOSE 8081

CMD ["node", "dist/index.js"]

# Stage 4: Production (app)
# Tiene que quedar ULTIMO: sin --target, docker construye el ultimo stage del
# archivo. Si `mcp` quedara al final, el build por defecto levantaria el MCP en
# lugar de la app. Igual los compose services declaran `target` explicito.
#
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
