# Multi-stage build for Next.js + PocketBase monorepo
FROM node:22-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat unzip curl
WORKDIR /app

# Install Yarn v4
RUN corepack enable && corepack prepare yarn@4.12.0 --activate

# Copy package files
COPY package.json yarn.lock .yarnrc.yml* ./
COPY webapp/package.json ./webapp/
COPY shared/package.json ./shared/
COPY pocketbase/package.json ./pocketbase/
# The CLI is not shipped in any image, but its manifest must be present so the
# workspace set matches the lockfile for `yarn install --immutable`.
COPY cli/package.json ./cli/

# Install dependencies
RUN yarn install --immutable

# -----------------------------------------------------------------------------
# PocketBase binary
#
# Deliberately a standalone stage that depends only on `base`. PocketBase is a
# static Go binary and its hooks run in PocketBase's own embedded JS VM, so
# nothing about this image needs yarn, node_modules, or the Next.js build.
# Keeping it off the deps -> builder chain is what lets the `pocketbase` target
# build in about a minute instead of dragging the whole webapp build through
# QEMU emulation first.
# Supports multi-architecture builds via TARGETARCH
# -----------------------------------------------------------------------------
FROM base AS pbbin
ARG POCKETBASE_VERSION=0.39.9
ARG TARGETARCH
RUN apk add --no-cache unzip curl
RUN mkdir -p /app/pocketbase && \
    POCKETBASE_ARCH=$(case "${TARGETARCH}" in \
        "amd64") echo "amd64" ;; \
        "arm64") echo "arm64" ;; \
        *) echo "amd64" ;; \
    esac) && \
    echo "Downloading PocketBase v${POCKETBASE_VERSION} for architecture: ${POCKETBASE_ARCH}" && \
    curl -f -L -S "https://github.com/pocketbase/pocketbase/releases/download/v${POCKETBASE_VERSION}/pocketbase_${POCKETBASE_VERSION}_linux_${POCKETBASE_ARCH}.zip" \
    -o /tmp/pocketbase.zip && \
    unzip /tmp/pocketbase.zip -d /app/pocketbase && \
    chmod +x /app/pocketbase/pocketbase && \
    rm /tmp/pocketbase.zip

# Build stage
FROM base AS builder
WORKDIR /app

# Build argument for NEXT_PUBLIC_POCKETBASE_URL
# - Production/Staging: "/" (routes through nginx)
# - Development: "http://localhost:8090" (direct connection)
ARG NEXT_PUBLIC_POCKETBASE_URL="/"

# Install Yarn v4
RUN corepack enable && corepack prepare yarn@4.12.0 --activate

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/.yarn ./.yarn
COPY --from=pbbin /app/pocketbase/pocketbase ./pocketbase/pocketbase

# Copy workspace files. `shared` is copied and built before `webapp` is copied,
# so a webapp-only change reuses the cached shared build layer.
COPY package.json yarn.lock .yarnrc.yml* ./
COPY webapp/package.json ./webapp/package.json
COPY shared ./shared
COPY pocketbase/pb_hooks ./pocketbase/pb_hooks
COPY pocketbase/pb_migrations ./pocketbase/pb_migrations
COPY pocketbase/package.json ./pocketbase/package.json
COPY cli/package.json ./cli/package.json

# Build shared package first (required by webapp)
RUN yarn workspace @project/shared build

COPY webapp ./webapp

# Build Next.js application. The build cache in .next/cache is only useful to
# a later `next build`, not at runtime, so it is dropped rather than shipped
# (and pushed) in every image.
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_POCKETBASE_URL=${NEXT_PUBLIC_POCKETBASE_URL}
RUN yarn workspace @project/webapp build && rm -rf webapp/.next/cache

# Ensure pb_migrations exists
RUN mkdir -p /app/pocketbase/pb_migrations

# -----------------------------------------------------------------------------
# Base Runner (Common setup for all runner stages)
# -----------------------------------------------------------------------------
FROM base AS runner-base
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Install Yarn v4
RUN corepack enable && corepack prepare yarn@4.12.0 --activate

# Create non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs && \
    adduser nextjs nodejs

# Create cache directories for Node.js and Yarn with proper permissions
RUN mkdir -p /app/.cache/node /app/.yarn/cache && \
    chown -R nextjs:nodejs /app/.cache /app/.yarn/cache

# Copy package files for workspace resolution
COPY --from=builder --chown=nextjs:nodejs /app/package.json ./
COPY --from=builder --chown=nextjs:nodejs /app/yarn.lock ./
COPY --from=builder --chown=nextjs:nodejs /app/.yarn ./.yarn
COPY --from=builder --chown=nextjs:nodejs /app/.yarnrc.yml ./.yarnrc.yml

# Copy node_modules (production deps)
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules

# -----------------------------------------------------------------------------
# Monolith Target
# -----------------------------------------------------------------------------
FROM runner-base AS monolith

# Log level for every service in the container: trace/verbose, debug, info,
# warn, error. See docker/log-prefix.awk for how it is applied.
ENV LOG_LEVEL=info
# Log timestamps are emitted as UTC and labelled Z.
ENV TZ=UTC
ENV POCKETBASE_URL="http://localhost:8090"

# Install supervisor, nginx, and curl
RUN apk add --no-cache supervisor nginx curl && \
    rm -rf /var/cache/apk/*

# Create directories for supervisor and nginx
RUN mkdir -p /var/log/supervisor /var/run /etc/supervisor/conf.d && \
    mkdir -p /var/log/nginx /var/cache/nginx /var/run/nginx && \
    chown -R nextjs:nodejs /var/log/supervisor /var/run && \
    chown -R nginx:nginx /var/log/nginx /var/cache/nginx /var/run/nginx

# Copy PocketBase binary and files
COPY --from=builder --chown=nextjs:nodejs /app/pocketbase/pocketbase ./pocketbase/pocketbase
COPY --from=builder --chown=nextjs:nodejs /app/pocketbase/pb_hooks ./pocketbase/pb_hooks
COPY --from=builder --chown=nextjs:nodejs /app/pocketbase/pb_migrations ./pocketbase/pb_migrations

# Create pb_data and pb_storage directories in /data
RUN mkdir -p /data/pb_data /data/pb_storage && \
    chown -R nextjs:nodejs /data

# Copy workspace package.json files
COPY --from=builder --chown=nextjs:nodejs /app/webapp/package.json ./webapp/
COPY --from=builder --chown=nextjs:nodejs /app/shared/package.json ./shared/
COPY --from=builder --chown=nextjs:nodejs /app/pocketbase/package.json ./pocketbase/

# Copy built application files
COPY --from=builder --chown=nextjs:nodejs /app/webapp/.next ./webapp/.next
COPY --from=builder --chown=nextjs:nodejs /app/webapp/public ./webapp/public
COPY --from=builder --chown=nextjs:nodejs /app/webapp/next.config.ts ./webapp/next.config.ts
COPY --from=builder --chown=nextjs:nodejs /app/webapp/tsconfig.json ./webapp/tsconfig.json
COPY --from=builder --chown=nextjs:nodejs /app/shared/dist ./shared/dist

# Copy config scripts
COPY --chown=root:root docker/supervisord.conf /etc/supervisor/conf.d/supervisord.conf
COPY --chown=root:root docker/nginx.conf /etc/nginx/nginx.conf
COPY --chown=nextjs:nodejs docker/start.sh /app/start.sh
COPY --chown=root:root docker/graceful-shutdown.sh /app/docker/graceful-shutdown.sh
COPY --chown=root:root docker/log-prefix.sh docker/log-prefix.awk /app/docker/
# Sourced by start.sh, so it needs no execute bit - just root ownership, since
# it resolves the superuser credentials.
COPY --chown=root:root docker/pb-superuser.sh /app/docker/pb-superuser.sh

RUN chmod +x /app/start.sh && \
    chmod +x /app/docker/graceful-shutdown.sh && \
    chmod +x /app/docker/log-prefix.sh && \
    chmod 644 /app/docker/log-prefix.awk && \
    chmod 644 /app/docker/pb-superuser.sh && \
    chmod 644 /etc/nginx/nginx.conf

EXPOSE 80
ENV HOSTNAME="0.0.0.0"
STOPSIGNAL SIGTERM
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD curl -f http://localhost/health || exit 1

CMD ["/app/start.sh"]

# -----------------------------------------------------------------------------
# Webapp Target
# -----------------------------------------------------------------------------
FROM runner-base AS webapp

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
ENV LOG_LEVEL=info
ENV TZ=UTC

# Install curl for healthcheck
RUN apk add --no-cache curl && \
    rm -rf /var/cache/apk/*

# Copy necessary package.json
COPY --from=builder --chown=nextjs:nodejs /app/webapp/package.json ./webapp/
COPY --from=builder --chown=nextjs:nodejs /app/shared/package.json ./shared/

# Copy built files
COPY --from=builder --chown=nextjs:nodejs /app/webapp/.next ./webapp/.next
COPY --from=builder --chown=nextjs:nodejs /app/webapp/public ./webapp/public
COPY --from=builder --chown=nextjs:nodejs /app/webapp/next.config.ts ./webapp/next.config.ts
COPY --from=builder --chown=nextjs:nodejs /app/webapp/tsconfig.json ./webapp/tsconfig.json
COPY --from=builder --chown=nextjs:nodejs /app/shared/dist ./shared/dist

# Same log format as the monolith, minus supervisord: the wrapper filters this
# one process's output.
COPY --chown=root:root docker/run-service.sh docker/log-prefix.sh docker/log-prefix.awk /app/docker/
RUN chmod +x /app/docker/run-service.sh /app/docker/log-prefix.sh && \
    chmod 644 /app/docker/log-prefix.awk

USER nextjs
EXPOSE 3000

CMD ["/app/docker/run-service.sh", "nextjs", "yarn", "workspace", "@project/webapp", "start"]

# -----------------------------------------------------------------------------
# PocketBase Target
# -----------------------------------------------------------------------------
# Built from `base` rather than `runner-base` on purpose: runner-base pulls
# node_modules out of `builder`, which would make this image wait on the full
# Next.js build for files it never uses. See the pbbin stage above.
FROM base AS pocketbase
WORKDIR /app

# Install curl
RUN apk add --no-cache curl && \
    rm -rf /var/cache/apk/*

# Create non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs && \
    adduser nextjs nodejs

# Copy PocketBase binary and files. The hooks and migrations are plain source
# files, so they come straight from the build context - no build step makes them.
COPY --from=pbbin --chown=nextjs:nodejs /app/pocketbase/pocketbase ./pocketbase/pocketbase
COPY --chown=nextjs:nodejs pocketbase/pb_hooks ./pocketbase/pb_hooks
COPY --chown=nextjs:nodejs pocketbase/pb_migrations ./pocketbase/pb_migrations
COPY --chown=nextjs:nodejs docker/start_pb.sh /app/start_pb.sh
COPY --chown=root:root docker/run-service.sh docker/log-prefix.sh docker/log-prefix.awk /app/docker/
# Sourced by start_pb.sh, so it needs no execute bit.
COPY --chown=root:root docker/pb-superuser.sh /app/docker/pb-superuser.sh

ENV LOG_LEVEL=info
ENV TZ=UTC

# Create pb_data and pb_storage directories in /data
RUN mkdir -p /data/pb_data /data/pb_storage && \
    chown -R nextjs:nodejs /data && \
    chmod +x /app/start_pb.sh /app/docker/run-service.sh /app/docker/log-prefix.sh && \
    chmod 644 /app/docker/log-prefix.awk /app/docker/pb-superuser.sh

USER nextjs
EXPOSE 8090

CMD ["/app/start_pb.sh"]
