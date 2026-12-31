FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY index.html callback.html vite.config.ts tsconfig.json ./
COPY src ./src
ARG VITE_TENSORPASS_SITE_KEY
RUN npm run build && npm prune --omit=dev --ignore-scripts --offline --no-audit --no-fund

FROM node:24-bookworm-slim
WORKDIR /app
ARG ROOMTONE_REVISION=unknown
LABEL org.opencontainers.image.revision=$ROOMTONE_REVISION
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
COPY server ./server
COPY src/catalog.ts ./src/catalog.ts
ENV NODE_ENV=production HOST=0.0.0.0
USER node
CMD ["node", "server/http.ts"]
